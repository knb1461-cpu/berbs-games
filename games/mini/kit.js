// The engine under the seven action mini games: a sharp picture on every screen, the same speed on every computer, keys for
// one or two players, pause, medals, sparks and sounds. A game is one object in Mini.games; games/mini/README.md says what
// belongs in it. Uses the helpers in src/js/core.js, openBook() from src/js/catalog.js and the characters in games/shared.
const Mini=(()=>{
  const TAU=Math.PI*2,STEP=1/120,games={},MUTE={tone(){},noise(){},slide(){}},TEAM=['#5df7ee','#ff8ad8'];
  const clamp=(x,lo,hi)=>x<lo?lo:x>hi?hi:x,mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(mix(v,B[i],clamp(t,0,1))).toString(16).padStart(2,'0')).join('')};

  // ---- sparks, floating numbers, shaking. All of it is only for show: it never changes how a game goes.
  function effects(calm){
    let bits=[],words=[],rings=[],shake=0,flash=null;
    const rnd=(a,b)=>a+Math.random()*(b-a);
    return {
      wait:0,
      burst(x,y,{n=12,speed=150,color='#fff',life=.5,size=4,gravity=0,up=0,star=false,spread=TAU,turn=0}={}){
        const colors=[].concat(color);
        for(let i=0,m=calm?Math.ceil(n/3):n;i<m;i++){const a=turn+rnd(-.5,.5)*spread,v=speed*rnd(.25,1);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,life:life*rnd(.6,1),t:0,size:size*rnd(.6,1.2),color:colors[i%colors.length],gravity,star,spin:rnd(-6,6)})}
        if(bits.length>320)bits.splice(0,bits.length-320);
      },
      word(x,y,text,color='#fff',size=19){words.push({x,y,text,color,size,t:0});if(words.length>16)words.shift()},
      ring(x,y,r=40,color='#fff',width=4){rings.push({x,y,r,color,width,t:0})},
      shake(k=6){if(!calm)shake=Math.max(shake,k)},
      flash(color='#fff',a=.4){if(!calm)flash={color,a}},
      freeze(t=.05){if(!calm)this.wait=Math.max(this.wait,t)},
      tick(dt){
        for(const b of bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.gravity*dt;b.vx*=1-1.4*dt}
        for(const w of words)w.t+=dt;for(const r of rings)r.t+=dt;
        bits=bits.filter(b=>b.t<b.life);words=words.filter(w=>w.t<.95);rings=rings.filter(r=>r.t<.42);
        shake=Math.max(0,shake-dt*26);if(flash&&(flash.a-=dt*1.9)<=0)flash=null;
      },
      offset:()=>shake>.2?[rnd(-shake,shake),rnd(-shake,shake)]:[0,0],
      draw(P,w,h){
        const c=P.c;
        for(const r of rings){c.globalAlpha=1-r.t/.42;P.ring(r.x,r.y,r.r*(.35+.65*r.t/.42),r.width,r.color)}
        for(const b of bits){c.globalAlpha=Math.min(1,2*(1-b.t/b.life));if(b.star)P.star(b.x,b.y,b.size,b.color,b.t*b.spin);else P.box(b.x-b.size/2,b.y-b.size/2,b.size,b.size,b.color)}
        for(const q of words){c.globalAlpha=Math.min(1,3*(1-q.t/.95));P.text(q.text,q.x,q.y-34*Math.sqrt(q.t),{size:q.size*(q.t<.12?.7+q.t*2.5:1),color:q.color,edge:'#12051f'})}
        c.globalAlpha=1;
        if(flash){c.globalAlpha=Math.min(1,flash.a);P.box(0,0,w,h,flash.color);c.globalAlpha=1}
      }
    };
  }

  // ---- drawing. Everything is in the game's own units; the kit takes care of the real number of pixels.
  function pen(c){
    const layers=new Map(),comic='"Comic Sans MS","Comic Sans","Chalkboard SE","Comic Neue","Trebuchet MS",sans-serif';
    const P={
      c,scale:1,
      box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)},
      round(x,y,w,h,r,color){c.fillStyle=color;P.path(x,y,w,h,r);c.fill()},
      path(x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()},
      disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()},
      oval(x,y,a,b,color,turn=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),turn,0,TAU);c.fill()},
      ring(x,y,r,width,color,from=0,to=TAU){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,Math.max(0,r),from,to);c.stroke()},
      line(color,width,...xy){c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()},
      poly(color,...xy){c.fillStyle=color;c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fill()},
      star(x,y,r,color,turn=0,points=5,inner=.47){c.fillStyle=color;c.beginPath();for(let i=0;i<points*2;i++){const a=turn+i*Math.PI/points-Math.PI/2,q=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()},
      heart(x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y+r*.85);c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.8,y-r*1.1,x,y-r*.35);c.bezierCurveTo(x+r*.8,y-r*1.1,x+r*1.5,y-r*.1,x,y+r*.85);c.fill()},
      // pixel: the site's own letters, for headlines. edge: a dark outline, so that it can be read on anything.
      text(s,x,y,{size=18,color='#fff',align='center',pixel=false,edge=''}={}){
        c.font=(pixel?'400 '+size+'px "Berb Pixel",':'700 '+size+'px ')+comic;c.textAlign=align;c.textBaseline='alphabetic';
        if(edge){c.strokeStyle=edge;c.lineWidth=Math.max(2,size*.2);c.lineJoin='round';c.strokeText(s,x,y)}
        c.fillStyle=color;c.fillText(s,x,y);
      },
      sky(w,h,...stops){const g=c.createLinearGradient(0,0,0,h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));P.box(0,0,w,h,g)},
      at(x,y,turn,draw,sx=1,sy=sx){c.save();c.translate(x,y);if(turn)c.rotate(turn);if(sx!==1||sy!==1)c.scale(sx,sy);draw();c.restore()},
      // One of the site's characters, standing in the middle of x, y. Until the picture is there: a yellow ball.
      person(id,x,y,size,turn=0,sx=1,sy=1){const q=People.get(id);P.at(x,y,turn,()=>{if(q){const k=size/Math.max(q.w,q.h);c.drawImage(q.image,q.x,q.y,q.w,q.h,-q.w*k/2,-q.h*k/2,q.w*k,q.h*k)}else P.disc(0,0,size*.4,'#ffd43b')},sx,sy)},
      photo(name,x,y,size,turn=0,sx=1,sy=1){const q=People.photo(name);if(q)P.at(x,y,turn,()=>c.drawImage(q,-size/2,-size/2,size,size),sx,sy);else P.disc(x,y,size*.42,'#ff9fc0')},
      // A wide band with big letters across the middle.
      banner(w,h,text,sub='',color='#ffe451',k=1){
        const y=h*.42,b=(sub?84:62)*k;P.box(0,y-b/2,w,b,'#12062bdd');P.box(0,y-b/2,w,3,color);P.box(0,y+b/2-3,w,3,color);
        P.text(text,w/2,y+(sub?0:10*k),{size:30*k,color,pixel:true});if(sub)P.text(sub,w/2,y+27*k,{size:17*k,color:'#e9ddff'});
      },
      // Something that stays the same is painted once and then only copied. "paint" gets a pen of its own.
      layer(name,x,y,w,h,paint){
        let q=layers.get(name);
        if(!q){q=document.createElement('canvas');q.width=Math.max(1,Math.ceil(w*P.scale));q.height=Math.max(1,Math.ceil(h*P.scale));const Q=pen(q.getContext('2d'));Q.scale=P.scale;Q.c.scale(P.scale,P.scale);paint(Q);layers.set(name,q);if(layers.size>44)layers.delete(layers.keys().next().value)}
        c.drawImage(q,x,y,w,h);
      },
      forget(){layers.clear()}
    };
    return P;
  }

  // ---- sounds that tone() cannot make: hits, engines and swoops. Same mute switch.
  let hiss=null;
  function noise(hz=700,time=.2,volume=.09,to=hz*.35){
    if(!sounds)return;if(!audio){warmUp(()=>noise(hz,time,volume,to));return}
    try{
      const out=speaker();if(!out)return;
      if(!hiss){hiss=out.createBuffer(1,out.sampleRate,out.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
      const node=out.createBufferSource(),low=out.createBiquadFilter(),gain=out.createGain(),t=out.currentTime;
      node.buffer=hiss;node.loop=true;node.loopStart=Math.random()*.5;low.type='lowpass';low.frequency.setValueAtTime(hz,t);low.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+time);
      gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+time);node.connect(low);low.connect(gain);gain.connect(out.destination);
      node.start(t,Math.random()*.5);node.stop(t+time+.02);node.onended=()=>{node.disconnect();low.disconnect();gain.disconnect()};
    }catch{}
  }
  function slide(from,to,time=.12,volume=.035,type='triangle'){
    if(!sounds)return;if(!audio){warmUp(()=>slide(from,to,time,volume,type));return}
    try{
      const out=speaker();if(!out)return;const node=out.createOscillator(),gain=out.createGain(),t=out.currentTime;
      node.type=type;node.frequency.setValueAtTime(from,t);node.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+time);
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+time+.04);
      node.connect(gain);gain.connect(out.destination);node.start(t);node.stop(t+time+.06);node.onended=()=>{node.disconnect();gain.disconnect()};
    }catch{}
  }

  // ---- one round of a game, without any page around it. The page uses this, and so do the tests.
  function round(key,{mode:wanted='',random=Math.random,calm=false,sound=MUTE}={}){
    const def=games[key],mode=def.modes.find(m=>m.id===wanted)||def.modes[0],two=mode.players===2,w=mode.w||def.w,h=mode.h||def.h;
    const down=[new Map(),new Map()],fx=effects(calm),any=(a,p=0)=>{for(const v of down[p].values())if(v===a)return true;return false};
    const r={key,mode,two,w,h,fx,time:0,score:0,sides:[0,0],info:['',''],end:null,changed:true};
    const g={
      mode,two,w,h,calm,random,fx,sound,
      int:n=>Math.floor(random()*n),pick:l=>l[Math.floor(random()*l.length)],
      get time(){return r.time},get score(){return r.score},
      held:any,axis:(p=0)=>any('right',p)-any('left',p),axisY:(p=0)=>any('down',p)-any('up',p),
      points(n,x,y,color){if(!n||r.end)return;r.score=Math.max(0,r.score+n);r.changed=true;if(x!==undefined)fx.word(x,y,(n>0?'+':'')+n,color)},
      extra(name,value){value=String(value);if(r.info[0]!==name||r.info[1]!==value){r.info=[name,value];r.changed=true}},
      side(p,n){r.sides[p]=n;r.changed=true},
      // Holding something down that is not a key, such as a finger on the board.
      hold(a,p,id){down[p].set(id,a)},free(p,id){down[p].delete(id)},
      over(end){if(!r.end)r.end={won:false,text:'',...end}}
    };
    r.sim=def.create(g);
    // id tells two keys for the same thing apart, so letting go of one of them does not stop the other.
    r.press=(a,p=0,id=a)=>{if(r.end)return;down[p].set(id,a);if(r.sim.input)r.sim.input(a,p)};
    r.lift=(id,p=0)=>{const a=down[p].get(id);if(a===undefined)return;down[p].delete(id);if(!r.end&&r.sim.release)r.sim.release(a,p)};
    r.letGo=()=>down.forEach(d=>d.clear());
    r.step=()=>{
      if(r.end)return;
      if(fx.wait>0){fx.wait-=STEP;fx.tick(STEP);return}
      r.time+=STEP;r.sim.tick(STEP);fx.tick(STEP);
    };
    return r;
  }

  // Two players: who has won how many rounds, and the break between two rounds. begin() starts the next one.
  function match(g,begin,to=3){
    const won=[0,0];let rest=0,text='',sub='',color='';
    g.extra('First to',to);
    return {
      won,resting:()=>rest>0,
      point(p,why=''){
        if(rest>0)return;const who=p===0||p===1;if(who)g.side(p,++won[p]);
        text=who?'Player '+(p+1)+'!':'Nobody!';sub=why;color=who?TEAM[p]:'#ffe451';rest=who&&won[p]>=to?1.5:1.9;g.sound.tone(who?[523,659,784]:[392,392],.1);
      },
      tick(dt){
        if(rest<=0)return false;rest-=dt;if(rest>0)return true;
        const w=won.findIndex(n=>n>=to);if(w>=0)g.over({winner:w,text:won[w]+' : '+won[1-w]});else begin();return true;
      },
      draw(P){if(rest>0)P.banner(g.w,g.h,text,sub,color)}
    };
  }

  // ---- the page around it
  const MOVES={left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS']},MEDALS=['none','bronze','silver','gold'];
  const kind=m=>m.kind||'score',clock=ms=>Math.floor(ms/60000)+':'+(ms/1000%60).toFixed(2).padStart(5,'0');
  // "[Space] jumps" becomes a drawn key.
  const withKeys=s=>escText(s).replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>');

  function run(key,on){
    const def=games[key],book=openBook(key),title=gameById(key).title,touch=matchMedia('(any-pointer:coarse)').matches,fingers=matchMedia('(pointer:coarse)').matches,sound={tone,noise,slide};
    let mode=def.modes.find(m=>m.id===book.get('mode',''))||def.modes[0],r,best=0,state='ready',raf=0,last=0,spare=0,wait=0,beat=1,overAt=-1e9;

    stage.innerHTML='<div class="casual is-'+key+'"><div class="gamebox"><div class="game-stats"><div><small id="pointsName"></small><b id="points"></b></div><div><small id="bestName"></small><b id="best"></b></div><div><small id="extraName"></small><b id="extra"></b></div><button type="button" class="chip" id="pauseMini" disabled>Pause</button></div>'+
      '<div class="pad pad-far" data-player="1" hidden></div><div class="playfield"><canvas id="board" tabindex="0" aria-label="'+escText(title)+' game"></canvas>'+
      '<div class="veil"><div class="gamecall"><span class="medal" id="medal" hidden></span><h3 id="promptTitle"></h3><p id="promptBody" role="status"></p><div class="modes" id="modes" role="group" aria-label="How to play it">'+(def.modes.length>1?def.modes.map(m=>'<button type="button" data-mode="'+m.id+'">'+escText(m.name)+'</button>').join(''):'')+'</div><div class="call-row"><button type="button" class="primary" id="startMini">Start</button><button type="button" class="chip" id="menuMini" hidden>Menu</button></div></div></div></div>'+
      '<div class="pad" data-player="0"></div></div><aside class="helpbox"><h3>How to play</h3><p id="tips"></p><div class="goals" id="goals"></div><div class="subhelp">'+(touch?'':'<kbd>P</kbd> pauses the game.')+'</div><button class="chip" id="restartMini" type="button">Restart</button></aside></div>';
    const box=$('.casual'),field=$('.playfield'),cv=$('#board'),veil=$('.veil'),pauseBtn=$('#pauseMini'),go=$('#startMini'),menu=$('#menuMini'),P=pen(cv.getContext('2d'));

    // ---- records and medals. The first mode of a game keeps its record where it always was: berbs.games.best.<game>.
    const first=m=>m===def.modes[0],goals=m=>first(m)?Rules.MEDALS[key]:m.medals;
    const recordOf=m=>kind(m)==='duel'?0:first(m)?Math.max(0,Math.floor(Number(read('best.'+key,0))||0)):kind(m)==='time'?book.low(m.id):book.best(m.id);
    const show=(m,n)=>kind(m)==='time'?clock(n):n.toLocaleString('en-US');
    const medal=(m,n)=>first(m)?Rules.medal(key,n):goals(m)&&n?goals(m).filter(x=>kind(m)==='time'?n<=x:n>=x).length:0;
    // Stores the score if it is the best so far. Runs also when the page is closed in the middle of a game.
    function record(){
      if(!r||kind(mode)==='duel'||state==='ready')return false;
      if(kind(mode)==='time')return !!r.end&&r.end.won&&book.under(mode.id,Math.max(1,Math.round(r.time*1000)));
      if(r.score<=recordOf(mode))return false;
      return first(mode)?save('best.'+key,r.score):book.beat(mode.id,r.score);
    }

    function stats(){
      r.changed=false;const duel=kind(mode)==='duel',now=kind(mode)==='time'?r.time*1000:r.score,top=kind(mode)==='time'?best:Math.max(best,r.score);
      for(const [id,text] of [['pointsName',duel?'Player 1':kind(mode)==='time'?'Time':'Score'],['points',duel?String(r.sides[0]):kind(mode)==='time'?clock(now).slice(0,-1):show(mode,now)],['bestName',duel?'Player 2':'Best'],['best',duel?String(r.sides[1]):top?show(mode,top):'0'],['extraName',r.info[0]],['extra',r.info[1]]]){const el=$('#'+id);if(el.textContent!==text)el.textContent=text}
    }
    function panel(head,text,action,{choose=true,won=0}={}){
      $('#promptTitle').textContent=head;$('#promptBody').textContent=text;go.textContent=action;menu.hidden=choose;$('#modes').hidden=!choose||def.modes.length<2;
      const m=$('#medal');m.hidden=!won;m.className='medal is-'+MEDALS[won];m.title=won?MEDALS[won]+' medal':'';veil.hidden=false;
    }
    function welcome(){
      const n=recordOf(mode),l=goals(mode),next=l&&l.find(x=>kind(mode)==='time'?!n||n>x:n<x);
      panel(title,(mode.text||def.text)+(n?' Best: '+show(mode,n)+'.':'')+(n&&next?' Next medal at '+show(mode,next)+'.':''),'Start',{won:medal(mode,n)});
    }
    function help(){
      $('#tips').innerHTML=withKeys((fingers?mode.touch||def.touch:mode.tips||def.tips)||'');
      const l=goals(mode),n=recordOf(mode);$('#goals').innerHTML=l?l.map((x,i)=>'<span class="'+(medal(mode,n)>i?'got':'')+'"><i class="medal is-'+MEDALS[i+1]+'"></i>'+show(mode,x).replace(/\.00$/,'')+'</span>').join(''):'';
      $$('#modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode.id)));
      for(const el of $$('.pad')){const p=Number(el.dataset.player);el.hidden=p>0&&!r.two;el.innerHTML=el.hidden?'':(mode.pad||def.pad||[]).map(([a,t,aria])=>'<button type="button" class="chip'+(t.length>2?' word':'')+'" data-command="'+a+'" aria-label="'+(r.two?'Player '+(p+1)+': ':'')+aria+'">'+t+'</button>').join('')}
    }
    function fresh(){r=round(key,{mode:mode.id,calm:prefersReduced.matches,sound});best=recordOf(mode);spare=0}
    function setMode(m){
      record();mode=m;state='ready';fresh();book.put('mode',m.id);
      field.style.setProperty('--w',r.w);field.style.setProperty('--h',r.h);box.dataset.mode=m.id;box.dataset.players=r.two?'2':'1';
      pauseBtn.disabled=true;pauseBtn.textContent='Pause';help();stats();welcome();P.forget();fit();draw();
    }

    // ---- start, pause, end
    function start(){
      record();fresh();state='running';book.add('plays');beat=.6;wait=r.two?1.8:0;
      pauseBtn.disabled=false;pauseBtn.textContent='Pause';veil.hidden=true;stats();P.forget();last=performance.now();cv.focus({preventScroll:true});if(!wait)tone([440,660]);else tone([440]);request();
    }
    function pause(){
      if(state!=='running')return;
      state='paused';r.letGo();pauseBtn.textContent='Resume';record();
      panel('Paused',kind(mode)==='duel'?r.sides.join(' : '):kind(mode)==='time'?clock(r.time*1000):'Score '+show(mode,r.score)+'.','Resume',{choose:false});tone([523,392]);
    }
    function resume(){
      if(state!=='paused')return;
      state='running';pauseBtn.textContent='Pause';veil.hidden=true;last=performance.now();beat=.3;wait=.9;tone([440]);cv.focus({preventScroll:true});request();
    }
    function finish(){
      const e=r.end,had=medal(mode,recordOf(mode)),better=record(),now=medal(mode,recordOf(mode)),duel=kind(mode)==='duel';
      state='over';overAt=performance.now();r.letGo();pauseBtn.disabled=true;best=recordOf(mode);stats();help();
      const score=duel?'':kind(mode)==='time'?(e.won?'Time '+clock(r.time*1000)+'.':''):'Score '+show(mode,r.score)+'.',news=now>had?' That is '+(now===3?'gold':now===2?'silver':'bronze')+'!':better?' New best!':'';
      panel(duel?(e.winner===0||e.winner===1?'Player '+(e.winner+1)+' wins!':'A tie!'):e.title||(e.won?'You win!':'Game over'),[e.text,score].filter(Boolean).join(' ')+news,duel?'Rematch':'Play again',{won:duel?0:kind(mode)==='time'?(e.won?medal(mode,r.time*1000):0):medal(mode,r.score)});
      if(e.won||duel||better||now>had){tone([523,659,784,1047]);celebration($('#promptTitle'))}else tone([392,277,196],.16);
    }

    // ---- the picture
    function fit(){
      const W=Math.round((cv.clientWidth||r.w)*Math.min(2,window.devicePixelRatio||1)),H=Math.round(W*r.h/r.w);
      if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;P.forget()}
      P.scale=W/r.w;
    }
    function draw(){
      const c=P.c,s=P.scale,[dx,dy]=r.fx.offset();c.setTransform(s,0,0,s,0,0);c.globalAlpha=1;
      if(dx||dy){P.box(0,0,r.w,r.h,'#0b0419');c.translate(dx,dy)}
      r.sim.draw(P);r.fx.draw(P,r.w,r.h);c.setTransform(s,0,0,s,0,0);
      if(wait>0&&state==='running'){const n=Math.ceil(wait/beat),k=1-(wait/beat)%1;P.text(String(n),r.w/2,r.h*.46+30,{size:78*(1.25-k*.35),color:'#ffe451',pixel:true,edge:'#12051f'})}
    }
    function request(){if(!raf&&state==='running')raf=requestAnimationFrame(loop)}
    function loop(now){
      raf=0;if(state!=='running')return;
      const dt=clamp((now-last)/1000,0,.1);last=now;
      if(wait>0){const n=Math.ceil(wait/beat);wait-=dt;if(wait<=0)tone([660,880]);else if(Math.ceil(wait/beat)!==n)tone([440])}
      else for(spare+=dt;spare>=STEP&&!r.end;spare-=STEP)r.step();
      if(r.changed||kind(mode)==='time')stats();
      draw();if(r.end)finish();else request();
    }

    // ---- keys. Two players: WASD is player 1, the arrows are player 2. Alone, both work.
    function meaning(code){
      for(const a in MOVES){const i=MOVES[a].indexOf(code);if(i>=0)return [a,r.two?1-i:0]}
      if(code==='Space')return ['act',0];if(code==='Enter'&&r.two)return ['act',1];
      return ((r.two?def.keys2:def.keys)||{})[code]||null;
    }
    const pressStart=()=>{if(state!=='over'||performance.now()-overAt>520)go.click()};
    on(document,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat){if(state==='running')pause();else if(state==='paused')resume()}return}
      if(state!=='running'){
        const at=e.target.closest?e.target.closest('button,select,input'):null,a=meaning(e.code);
        if(at&&(at.tagName!=='BUTTON'||e.code==='Space'||e.code==='Enter'))return;
        if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)pressStart()}
        else if(a&&state!=='paused'&&(a[0]==='left'||a[0]==='right')&&!e.repeat){e.preventDefault();const l=def.modes,i=l.indexOf(mode)+(a[0]==='left'?-1:1);if(l[i]){setMode(l[i]);tone([523],.05)}}
        return;
      }
      if((e.code==='Space'||e.code==='Enter')&&e.target.closest&&e.target.closest('button'))return;
      const a=meaning(e.code);if(!a)return;
      e.preventDefault();if(!e.repeat&&wait<=0)r.press(a[0],a[1],e.code);else if(!e.repeat&&['left','right','up','down'].includes(a[0]))r.press(a[0],a[1],e.code);
    });
    on(document,'keyup',e=>{const a=meaning(e.code);if(a)r.lift(e.code,a[1])});

    // ---- fingers and the mouse
    on(box,'pointerdown',e=>{
      const b=e.target.closest('.pad button');if(!b||state!=='running')return;
      e.preventDefault();b.setPointerCapture(e.pointerId);r.press(b.dataset.command,Number(b.parentElement.dataset.player),'finger'+e.pointerId);
    });
    on(box,'lostpointercapture',e=>{for(const p of [0,1])r.lift('finger'+e.pointerId,p)});
    on(box,'click',e=>{const b=e.target.closest('.pad button');if(b&&!e.detail&&state==='running'){const p=Number(b.parentElement.dataset.player);r.press(b.dataset.command,p,'click');r.lift('click',p)}});
    const spot=e=>{const q=cv.getBoundingClientRect();return [(e.clientX-q.x)*r.w/q.width,(e.clientY-q.y)*r.h/q.height]};
    const point=(what,e)=>{if(state==='running'&&wait<=0&&r.sim.pointer)r.sim.pointer(what,...spot(e),e.pointerId,e.pointerType==='mouse')};
    on(cv,'pointerdown',e=>{if(state!=='running')return;e.preventDefault();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch{}point('down',e)});
    on(cv,'pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)point('move',e)});
    for(const t of ['pointerup','pointercancel'])on(cv,t,e=>point('up',e));

    go.onclick=()=>state==='paused'?resume():start();pauseBtn.onclick=()=>state==='paused'?resume():pause();menu.onclick=()=>setMode(mode);$('#restartMini').onclick=start;
    on($('#modes'),'click',e=>{const b=e.target.closest('button');if(b){setMode(def.modes.find(m=>m.id===b.dataset.mode));tone([523],.05);go.focus({preventScroll:true})}});
    on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'blur',pause);on(window,'pagehide',record);
    const watch=new ResizeObserver(()=>{fit();if(state!=='running')draw()});
    setMode(mode);watch.observe(cv);
    // The pictures of the characters and the pixel letters can arrive a moment later.
    const again=[250,900,2200].map(t=>setTimeout(()=>{if(state!=='running'){P.forget();draw()}},t));
    box.game=()=>({state,mode:mode.id,round:r,wait});   // for the tests
    return ()=>{cancelAnimationFrame(raf);record();state='gone';watch.disconnect();again.forEach(clearTimeout)};
  }
  return {games,run,round,match,clamp,mix,blend,TAU,STEP,TEAM};
})();
