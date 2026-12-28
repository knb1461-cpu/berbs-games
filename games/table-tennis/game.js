// Table tennis: menus, controls, sounds and what is remembered. engine.js plays the match, view.js draws it.
// Saves: berbs.games.tennis.save, a book of progress (src/shared/rules.js): rivals beaten, records and choices.
const startTennis=(()=>{
  const clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v;
  const {PADDLES,TABLES}=TennisView,{RIVALS}=Tennis;
  // prize: what beating somebody unlocks is the paddle with the same name.
  const FACES={
    duck:{name:'Berb',line:'Learned the rules this morning.',win:'Quack. I was looking at the bread.',lose:'Beginner’s luck. Mine, I mean.'},
    love:{name:'Love duck',line:'Soft hands and a lot of spin. Never puts the controller down.',win:'You are so good! I love this game!',lose:'That was fun! Again? Again!'},
    pig:{name:'Pig',line:'Hits everything as hard as possible. Including the net.',win:'My headband was on wrong.',lose:'Did you hear that one? That was a good one.'},
    star:{name:'Eye star',line:'Sees where your shot goes before you do.',win:'I did not see that coming.',lose:'I saw that coming.'},
    rage:{name:'Rage duck',line:'Smashes first. Asks nothing.',win:'THIS TABLE IS BROKEN!',lose:'HA! HA HA! AGAIN!'},
    shush:{name:'Shush',line:'Nobody talks about how good Shush is.',win:'...',lose:'Shhh.'}
  };
  const LENGTHS={short:{label:'Short',to:5,best:1,say:'First to 5'},normal:{label:'Normal',to:11,best:1,say:'First to 11'},long:{label:'Best of 3',to:11,best:3,say:'Best of 3, to 11'}};
  const ORDER=RIVALS.map(r=>r.id);
  const KEYS=[{KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'},{ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'}];
  const oneOf=(v,o,d)=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(o,v)?v:d;
  // What the player picked. Whatever is saved, this makes something out of it that the game can work with.
  function choices(book){
    const f=book.get('faces',[]),one=oneOf(f[0],FACES,'duck'),other=oneOf(f[1],FACES,'love');
    return {paddle:oneOf(book.get('paddle'),PADDLES,'red'),table:oneOf(book.get('table'),TABLES,'blue'),length:oneOf(book.get('length'),LENGTHS,'normal'),help:book.get('help',true)!==false,faces:[one,other===one?ORDER.find(id=>id!==one):other]};
  }

  // ---- sounds: the click of the paddle, the tick of the table, the net, the floor, and the people watching
  let noise=null,claps=null;
  function boom(play){if(!sounds)return;if(!audio){warmUp(()=>{});return}try{const out=speaker();if(out)play(out,out.currentTime)}catch{}}
  function ping(out,t,from,to,time,volume,type='sine'){
    const o=out.createOscillator(),g=out.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+time);
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+time);o.connect(g);g.connect(out.destination);o.start(t);o.stop(t+time+.02);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function hiss(out,t,time,volume,pitch,kind='bandpass',buffer){
    if(!noise||noise.sampleRate!==out.sampleRate){noise=out.createBuffer(1,out.sampleRate/2,out.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const s=out.createBufferSource(),f=out.createBiquadFilter(),g=out.createGain();s.buffer=buffer||noise;f.type=kind;f.frequency.value=pitch;f.Q.value=.8;
    g.gain.setValueAtTime(volume,t);if(!buffer)g.gain.exponentialRampToValueAtTime(.0001,t+time);s.connect(f);f.connect(g);g.connect(out.destination);s.start(t);s.stop(t+time);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};
  }
  const hitSound=(hard,cut)=>boom((out,t)=>{hiss(out,t,.03+.03*hard,.1+.14*hard,1500+900*hard);ping(out,t,cut?760:1020+260*hard,cut?520:690,.06,.1+.08*hard);if(cut)hiss(out,t,.11,.035,3600)});
  const tableSound=v=>boom((out,t)=>{ping(out,t,1720,1310,.045,clamp(v*.035,.02,.11));hiss(out,t,.012,.03,3000)});
  const netSound=()=>boom((out,t)=>{hiss(out,t,.14,.1,420,'lowpass');ping(out,t,190,120,.12,.07)});
  const floorSound=v=>boom((out,t)=>ping(out,t,430,300,.06,clamp(v*.018,.01,.07)));
  // Many small claps at random moments. Made once, then only played.
  function applause(strong){
    boom((out,t)=>{
      if(!claps||claps.sampleRate!==out.sampleRate){
        const n=Math.floor(out.sampleRate*1.7);claps=out.createBuffer(1,n,out.sampleRate);const d=claps.getChannelData(0);
        for(let c=0;c<230;c++){const at=Math.floor(Math.random()*n*.93),loud=(.25+Math.random()*.75)*Math.sin(Math.PI*Math.min(1,at/n*1.15+.12));for(let i=0;i<out.sampleRate*.018&&at+i<n;i++)d[at+i]+=(Math.random()*2-1)*loud*Math.exp(-i/(out.sampleRate*.0035))}
      }
      hiss(out,t,1.7,.05+.11*strong,1300,'bandpass',claps);
    });
    if(strong>.75)setTimeout(quack,260);
  }

  const face=id=>id==='pig'?'<canvas class="tt-pig" width="200" height="200"></canvas>':avatar(id);
  const drawPigs=box=>box.querySelectorAll('.tt-pig').forEach(cv=>{const c=cv.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,100,100);TennisView.drawPig(c)});
  const kmh=v=>Math.round(v*3.6);
  const cap=(k,cls='')=>'<kbd'+(cls?' class="'+cls+'"':'')+'>'+k+'</kbd>';
  const wasd='<span class="tt-keys">'+cap('W')+cap('A')+cap('S')+cap('D')+'</span>',arrows='<span class="tt-keys">'+cap('↑')+cap('←')+cap('↓')+cap('→')+'</span>';

  return (id,on)=>{
    const book=openBook('tennis'),my=choices(book),beaten=id=>book.count(id),keep=k=>book.put(k,my[k]);
    let state='menu',match,setup={kind:'demo'},views=[],raf=0,last=0,count3=0,slow={sum:0,n:0,k:1},gone=false,lastMouse=null,menuBack=null,callTimer=0,tipTimer=0,points=0;
    const held=new Set(),touch=matchMedia('(pointer:coarse)').matches,calm=()=>prefersReduced.matches,light=()=>root.dataset.fx==='lite';
    stage.innerHTML='<div class="tt" id="tt"><div class="tt-views" id="ttViews"></div>'+
      '<div class="tt-hud" id="ttHud" hidden><div class="tt-side"><span class="tt-face" id="ttFace0"></span><b id="ttName0"></b><i class="tt-ball" id="ttServe0"></i></div>'+
      '<div class="tt-board"><b id="ttP0">0</b><span id="ttMid"></span><b id="ttP1">0</b></div>'+
      '<div class="tt-side is-right"><i class="tt-ball" id="ttServe1"></i><b id="ttName1"></b><span class="tt-face" id="ttFace1"></span></div></div>'+
      '<button type="button" class="tt-pause" id="ttPause" hidden>'+'Pause</button><div class="tt-call" id="ttCall" aria-hidden="true"></div><p class="tt-tip" id="ttTip" hidden></p><p class="sr" id="ttSay" aria-live="polite"></p><div class="tt-veil" id="ttVeil"></div></div>';
    const box=$('#tt'),area=$('#ttViews'),veil=$('#ttVeil'),hud=$('#ttHud'),tip=$('#ttTip'),call=$('#ttCall'),pauseButton=$('#ttPause');
    box.match=()=>match;   // the tests look at this, so they know where the ball is

    // ---- matches
    const rival=id=>RIVALS.find(r=>r.id===id);
    const open=id=>{const i=ORDER.indexOf(id);return i<=0||beaten(ORDER[i-1])>0};
    const hasPaddle=k=>k==='red'||beaten(k)>0;
    if(!hasPaddle(my.paddle))my.paddle='red';
    const two=()=>setup.kind==='two';
    function newMatch(next){
      setup=next;const L=LENGTHS[my.length];
      if(next.kind==='demo')match=Tennis.create({players:[rival('rage'),rival('shush')],to:11});
      else if(next.kind==='rally')match=Tennis.create({mode:'rally'});
      else if(next.kind==='two')match=Tennis.create({to:L.to,best:L.best,first:Math.random()<.5?1:0});
      else match=Tennis.create({players:[null,rival(next.rival)],to:L.to,best:L.best,first:next.rival==='duck'&&!book.count('won')?0:Math.random()<.5?1:0});
      held.clear();lastMouse=null;points=0;layout();views.forEach(v=>v.view.reset());steer();
    }
    // Who stands on the other side of a view, and which paddles are drawn in it.
    function looks(who){
      if(setup.kind==='demo')return {foeId:'shush',foe:PADDLES.shush,own:PADDLES.rage};
      if(two())return {foeId:my.faces[1-who],foe:PADDLES[my.faces[1-who]],own:PADDLES[my.faces[who]]};
      const id=setup.kind==='rally'?'duck':setup.rival;return {foeId:id,foe:PADDLES[id],own:PADDLES[my.paddle]};
    }

    // ---- the window: one view, or two next to each other. On a phone held upright they sit on top of each other, and the
    // upper one is turned around for the person sitting across.
    function layout(){
      const W=area.clientWidth,H=area.clientHeight,want=two()?2:1;if(!W||!H)return;
      const stacked=want===2&&W<H*1.05,turned=stacked&&touch;
      if(views.length!==want||area.dataset.turned!==String(turned)||area.dataset.stacked!==String(stacked)){
        views.forEach(v=>v.off.abort());for(const e of [area,box]){e.dataset.turned=turned;e.dataset.stacked=stacked}
        area.innerHTML=Array.from({length:want},(_,i)=>'<canvas class="tt-view" data-who="'+i+'" aria-label="'+(want===2?'Table tennis table, seen by player '+(i+1):'Table tennis table')+'"></canvas>').join('');
        views=[...area.children].map((canvas,i)=>{const v={canvas,who:i,view:TennisView.create(canvas,i),off:new AbortController(),turned:turned&&i===1};pointers(v);return v});
      }
      const w=stacked||want===1?W:Math.floor((W-6)/2),h=stacked?Math.floor((H-6)/2):H;
      const best=Math.min(devicePixelRatio||1,light()?1:2),k=Math.min(best,Math.sqrt((light()?7e5:15e5)/(w*h*want)))*slow.k;
      for(const v of views){v.w=w;v.h=h;v.canvas.style.width=w+'px';v.canvas.style.height=h+'px';v.view.size(w,h,Math.max(.4,Math.round(k*20)/20),TABLES[my.table])}
      if(state!=='play'&&state!=='menu')paint(0);
    }
    const paint=dt=>{for(const v of views)v.view.draw(match,{...looks(v.who),help:my.help&&setup.kind!=='demo',calm:calm()||light()},dt)};

    // ---- moving
    const REACH={point:.165,touch:.2,keys:.215};
    function steer(){
      if(!match||setup.kind==='demo')return;
      const down=side=>({up:0,down:0,left:0,right:0,...Object.fromEntries([...held].flatMap(c=>KEYS.filter((_,i)=>side===2||i===side).map(k=>k[c])).filter(Boolean).map(a=>[a,1]))});
      for(const i of two()?[0,1]:[0]){
        const p=match.players[i],d=down(two()?i:2);
        if(p.input.point&&!(d.up||d.down||d.left||d.right))continue;
        p.input={dx:d.right-d.left,dz:d.up-d.down};p.reach=REACH.keys;
      }
    }
    function serve(i,shot){if(state!=='play'||match.phase!=='serve'||match.server!==i||match.players[i].bot||match.clock<.25)return false;match.toss(i,shot);tip.hidden=true;return true}
    function pointers(v){
      const listen=(type,f)=>v.canvas.addEventListener(type,f,{signal:v.off.signal});
      const aim=(e,lift)=>{
        const r=v.canvas.getBoundingClientRect();let x=e.clientX-r.left,y=e.clientY-r.top;if(v.turned){x=r.width-x;y=r.height-y}
        const p=match.players[two()?v.who:0];if(p.bot)return;p.input={point:v.view.under(x,y-lift)};p.reach=lift?REACH.touch:REACH.point;
      };
      listen('pointermove',e=>{
        if(state!=='play'||setup.kind==='demo')return;
        if(e.pointerType==='mouse'){
          if(two())return;                                                            // two players share the keyboard
          // A mouse that only got bumped does not take over from the keys.
          if(!lastMouse)lastMouse=[e.clientX,e.clientY];
          if(!match.players[0].input.point&&Math.hypot(e.clientX-lastMouse[0],e.clientY-lastMouse[1])<8)return;
          lastMouse=[e.clientX,e.clientY];aim(e,0);
        }else if(v.finger===e.pointerId)aim(e,v.h*.1);
      });
      listen('pointerdown',e=>{
        if(state!=='play'||setup.kind==='demo')return;e.preventDefault();
        const i=two()?v.who:0;
        if(e.pointerType==='mouse'){if(two()){serve(match.server,{});return}aim(e,0)}
        else{if(v.finger!==undefined)return;v.finger=e.pointerId;v.canvas.setPointerCapture(e.pointerId);aim(e,v.h*.1)}
        serve(i,{});
      });
      for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(type,e=>{if(v.finger===e.pointerId)v.finger=undefined});
      listen('contextmenu',e=>e.preventDefault());
    }
    on(document,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.code==='Escape'||e.code==='KeyP'){if(e.repeat)return;if(state==='play')pause();else if(state==='paused')resume();else if(menuBack&&e.code==='Escape')menuBack();return}
      if(state!=='play')return;
      const side=KEYS.findIndex(k=>k[e.code]);
      if(side>=0){
        e.preventDefault();if(e.repeat)return;held.add(e.code);
        if(match&&!two())match.players[0].input.point=undefined;
        lastMouse=null;steer();
        const a=KEYS[side][e.code];if(a==='up'||a==='down')serve(two()?side:0,{power:a==='up'?1:0,cut:a==='down'?1:0});
      }else if((e.code==='Space'||e.code==='Enter')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();if(!e.repeat)serve(match.server,{})}
    });
    on(document,'keyup',e=>{held.delete(e.code);if(state==='play')steer()});

    // ---- what the players read and hear
    const nameOf=i=>two()?(area.clientWidth<700?'P':'Player ')+(i+1):i?setup.kind==='rally'?'Berb':FACES[setup.rival].name:'You';
    function shout(text,tone,small=''){
      const words='<div><b style="--tone:'+tone+'">'+escText(text)+'</b>'+(small?'<span>'+escText(small)+'</span>':'')+'</div>';
      call.innerHTML=words+(box.dataset.turned==='true'?words:'');   // once more, upside down, for the person sitting across
      call.classList.remove('is-on');void call.offsetWidth;call.classList.add('is-on');
      clearTimeout(callTimer);callTimer=setTimeout(()=>call.classList.remove('is-on'),1500);
    }
    const say=text=>{$('#ttSay').textContent=text};
    function showTip(html,time=0){tip.innerHTML=html;tip.hidden=false;clearTimeout(tipTimer);if(time)tipTimer=setTimeout(()=>{tip.hidden=true},time)}
    function board(){
      const rally=setup.kind==='rally',m=match;
      $('#ttP0').textContent=rally?m.players[0].hits:m.points[0];$('#ttP1').textContent=rally?Math.max(book.best('rally'),m.players[0].hits):m.points[1];
      $('#ttMid').textContent=rally?'best':m.best>1?m.games.join(' : '):'to '+m.to;
      for(const i of [0,1])$('#ttServe'+i).classList.toggle('is-on',!rally&&m.server===i);
    }
    function serveTip(){
      const i=match.server;tip.classList.toggle('is-far',box.dataset.turned==='true'&&i===1);if(match.players[i].bot){tip.hidden=true;return}
      if(two())showTip('<b>'+nameOf(i)+'</b> serves: '+(touch?'tap your half':(i?cap('↑')+' long or '+cap('↓')+' short':cap('W')+' long or '+cap('S')+' short')));
      else showTip(touch?'<b>Your serve.</b> Tap, then swipe where it should go.':'<b>Your serve.</b> Click or press '+cap('Space','wide')+'. '+cap('W')+' serves long, '+cap('S')+' short.');
    }
    function happened(e){
      for(const v of views)v.view.tell(match,e,calm());
      const demo=setup.kind==='demo';if(demo)return;
      if(e.type==='hit'){hitSound(clamp((e.speed-3.5)/6,0,1),e.cut>.4);if(setup.kind==='rally')board();if(e.smash)navigator.vibrate&&touch&&navigator.vibrate(18)}
      else if(e.type==='bounce')tableSound(e.speed);
      else if(e.type==='net'||e.type==='cord')netSound();
      else if(e.type==='floor')floorSound(e.speed);
      else if(e.type==='let'){shout('Let','#fff','Touched the net. Serve again.');say('Let. Serve again.')}
      else if(e.type==='ready'){
        board();serveTip();const p=match.pointFor();
        if(p){const deuce=match.points[0]===match.points[1];shout(p.match?'Match point':'Game point','#ffe451',nameOf(p.who));if(deuce)shout('Deuce','#ffe451')}
        else if(match.points[0]===match.points[1]&&match.points[0]>=match.to-1)shout('Deuce','#ffe451','Two points ahead wins');
        if(slow.redo){slow.redo=false;layout()}
      }
      else if(e.type==='point')pointWon(e);
      else if(e.type==='game'){shout(nameOf(e.to)+(e.to===0&&!two()?' win':' wins')+' the game','#5df7ee',match.games.join(' : '));applause(1);say('Game. '+match.games.join(' to '))}
      else if(e.type==='match')finish(e);
    }
    function pointWon(e){
      points++;board();
      if(setup.kind==='rally')return;
      const mine=e.to===0,good=two()||mine,what=e.ace?'Ace!':e.smash?'Smash!':{out:'Out!',net:'Net!',serve:'Fault!',short:'Too short!',miss:good?'Point!':'Missed!'}[e.why]||'Point!';
      const extra=e.rally>=8?'Rally of '+e.rally:two()||!mine?'Point for '+nameOf(e.to):'';
      shout(what,good?(two()?PADDLES[my.faces[e.to]].rubber:'#9dff78'):'#ff8aa8',extra);
      say(what.replace('!','')+'. '+match.points.join(' to ')+'.');
      if(good){tone(e.smash||e.ace?[659,880,1175]:[587,784],.075,.03);if(e.smash||e.ace||e.rally>10)applause(e.rally>16||e.smash?1:.6);else if(!two()||e.rally>6)applause(.25)}
      else{tone([330,262],.09,.026);if(e.rally>10)applause(.5)}
    }

    // ---- the end of a match
    function finish(e){
      state='over';tip.hidden=true;pauseButton.hidden=true;
      const m=match;let title,text,extra='',buttons,prize='';
      if(setup.kind==='rally'){
        const n=m.players[0].hits,old=book.best('rally'),record=book.beat('rally',n);
        title=record?'New record!':'Rally over';text=n+(n===1?' shot':' shots')+' back to Berb.'+(record?old?' Your old best was '+old+'.':'':' Your best is '+Math.max(old,n)+'.');
        buttons='<button type="button" class="primary" data-go="again">Try again</button><button type="button" class="chip" data-go="menu">Menu</button>';
        if(record)applause(1);
      }else{
        const mine=e.to===0;book.beat('longest',m.longest);
        extra='<dl class="tt-stats"><div><dt>Longest rally</dt><dd>'+m.longest+'</dd></div><div><dt>Fastest shot</dt><dd>'+kmh(m.fastest)+' km/h</dd></div><div><dt>Smashes</dt><dd>'+m.smashes.join(' : ')+'</dd></div><div><dt>Aces</dt><dd>'+m.aces.join(' : ')+'</dd></div></dl>';
        const score=m.sets.map(s=>s.join(':')).join(', ');
        if(two()){title=nameOf(e.to)+' wins!';text=score;buttons='<button type="button" class="primary" data-go="again">Rematch</button><button type="button" class="chip" data-go="menu">Menu</button>'}
        else{
          const who=setup.rival,f=FACES[who],first=mine&&!beaten(who),next=ORDER[ORDER.indexOf(who)+1];
          book.beat('fastest',kmh(m.fastest));
          if(mine){book.add('won');book.add(who);if(m.to===11&&m.sets.some(s=>s[0]===11&&s[1]===0))book.add('clean')}else book.add('lost');
          title=mine?'You win!':f.name+' wins';text=score+(m.sets.length>1?'. ':'. ')+'“'+(mine?f.win:f.lose)+'”';
          if(first){prize='<div class="tt-prize"><canvas data-paddle="'+who+'" width="120" height="150"></canvas><p><b>New paddle: '+escText(PADDLES[who].label)+'</b>'+(next?escText(FACES[next].name)+' wants to play you now.':'That was everybody. You are the champion!')+'</p></div>'}
          buttons=(mine&&next?'<button type="button" class="primary" data-go="next">Play '+escText(FACES[next].name)+'</button><button type="button" class="chip" data-go="again">Rematch</button>':'<button type="button" class="primary" data-go="again">'+(mine?'Again':'Rematch')+'</button>')+'<button type="button" class="chip" data-go="menu">Menu</button>';
        }
        applause(1);
      }
      if(two()||e.to===0||setup.kind==='rally')tone([523,659,784,1047],.11,.034);else tone([392,330,262],.15,.03);
      say(title+' '+text);
      setTimeout(()=>{
        if(gone||state!=='over')return;
        panel('<div class="tt-result"><h3>'+escText(title)+'</h3><p>'+escText(text)+'</p>'+prize+extra+'<div class="tt-row">'+buttons+'</div></div>',{again:()=>play(setup),next:()=>play({kind:'one',rival:ORDER[ORDER.indexOf(setup.rival)+1]}),menu:home});
        if(two()||e.to===0)celebration(veil.querySelector('h3'));
      },setup.kind==='rally'?500:1100);
    }

    // ---- menus
    // Shows a panel. Buttons with data-go call the function of that name.
    function panel(html,go,cls=''){
      veil.className='tt-veil '+cls;veil.innerHTML=html;veil.hidden=false;hud.hidden=setup.kind==='demo';drawPigs(veil);
      veil.querySelectorAll('[data-paddle]').forEach(cv=>{const c=cv.getContext('2d'),r=cv.width*.34;TennisView.paddle(c,cv.width/2,cv.height*.38,r,.28,1,PADDLES[cv.dataset.paddle])});
      veil.onclick=e=>{const b=e.target.closest('[data-go]');if(b&&!b.disabled&&go[b.dataset.go])go[b.dataset.go](b.dataset.what,b)};
      const f=veil.querySelector('.primary,[data-go]');if(f)f.focus({preventScroll:true});
    }
    const seg=(name,now,list)=>'<div class="choose" role="group" aria-label="'+name+'">'+list.map(([v,t])=>'<button type="button" data-go="'+name+'" data-what="'+v+'" aria-pressed="'+(v===now)+'">'+t+'</button>').join('')+'</div>';
    const beatenCount=()=>ORDER.filter(beaten).length;
    function home(){
      state='menu';menuBack=null;pauseButton.hidden=true;tip.hidden=true;call.classList.remove('is-on');
      if(setup.kind!=='demo'||!match||match.phase==='over')newMatch({kind:'demo'});
      const best=book.best('rally'),n=beatenCount();
      panel('<div class="tt-menu"><h3>Table Tennis</h3><div class="tt-modes">'+
        '<button type="button" class="tt-mode" data-go="one" style="--tone:#ffe451"><span class="tt-pic">'+face(ORDER[Math.min(n,ORDER.length-1)])+'</span><b>1 player</b><small>'+(n?n===ORDER.length?'All six beaten. Champion!':n+' of 6 rivals beaten':'Six rivals, one cup')+'</small></button>'+
        '<button type="button" class="tt-mode" data-go="two" style="--tone:#5df7ee"><span class="tt-pic'+(touch?' is-pair':' is-keys')+'">'+(touch?face(my.faces[0])+face(my.faces[1]):wasd+arrows)+'</span><b>2 players</b><small>'+(touch?'Same screen, one half each':'WASD against the arrow keys')+'</small></button>'+
        '<button type="button" class="tt-mode" data-go="rally" style="--tone:#ff69c9"><span class="tt-pic"><b class="tt-num">'+(best||'∞')+'</b></span><b>Rally</b><small>'+(best?'Your record. Beat it!':'How long can you keep it going?')+'</small></button></div>'+
        '<div class="tt-row">'+seg('length',my.length,Object.entries(LENGTHS).map(([k,v])=>[k,v.label]))+'<button type="button" class="chip" data-go="locker">Paddle and table</button><button type="button" class="chip" data-go="how">How to play</button></div></div>',
        {one:rivals,two:()=>pair(),rally:()=>play({kind:'rally'}),length:v=>{my.length=v;keep('length');home();veil.querySelector('[data-what='+v+']').focus()},locker,how:()=>howTo(home)});
    }
    function rivals(){
      menuBack=home;state='menu';
      panel('<div class="tt-menu"><h3>Pick a rival</h3><div class="tt-rivals">'+ORDER.map((id,i)=>{
        const f=FACES[id],can=open(id),n=beaten(id);
        return '<button type="button" class="tt-rival'+(can?'':' is-shut')+'" data-go="play" data-what="'+id+'" style="--tone:'+PADDLES[id].rubber+'"'+(can?'':' disabled')+'><span class="tt-pic">'+face(id)+'</span><b>'+(i+1)+'. '+f.name+'</b><small>'+(can?f.line:'Beat '+FACES[ORDER[i-1]].name+' first.')+'</small>'+(n?'<i class="tt-done" aria-label="Beaten '+(n===1?'once':n+' times')+'">✓'+(n>1?' '+n+'×':'')+'</i>':'')+'</button>';
      }).join('')+'</div><div class="tt-row"><button type="button" class="chip" data-go="back">Back</button></div></div>',{play:id=>play({kind:'one',rival:id}),back:home});
      const next=veil.querySelector('.tt-rival:not([disabled]):not(:has(.tt-done))')||veil.querySelector('.tt-rival');if(next)next.focus({preventScroll:true});
    }
    function pair(focus){
      menuBack=home;state='menu';
      const side=i=>'<div class="tt-pick" style="--tone:'+PADDLES[my.faces[i]].rubber+'"><b>Player '+(i+1)+'</b><span class="tt-pic">'+face(my.faces[i])+'</span>'+(touch?'<small>'+(i?'The other half':'Your half')+'</small>':i?arrows:wasd)+'<button type="button" class="chip" data-go="face" data-what="'+i+'" aria-label="Player '+(i+1)+': '+FACES[my.faces[i]].name+'. Change">'+FACES[my.faces[i]].name+'</button></div>';
      panel('<div class="tt-menu"><h3>2 players</h3><div class="tt-pair">'+side(0)+'<span class="tt-vs">vs</span>'+side(1)+'</div><p>'+(touch?'Everybody moves with a finger on their own half. Swipe through the ball to hit it hard.':'Each of you has your own view. Move left and right to reach the ball. Up hits hard, down puts spin on it.')+'</p>'+
        '<div class="tt-row"><button type="button" class="primary" data-go="play">Start</button>'+seg('length',my.length,Object.entries(LENGTHS).map(([k,v])=>[k,v.label]))+'<button type="button" class="chip" data-go="back">Back</button></div></div>',
        {play:()=>play({kind:'two'}),back:home,length:v=>{my.length=v;keep('length');pair('[data-what='+v+']')},face:i=>{i=+i;let n=ORDER.indexOf(my.faces[i]);do n=(n+1)%ORDER.length;while(ORDER[n]===my.faces[1-i]);my.faces[i]=ORDER[n];keep('faces');tone([523,784],.06);pair('[data-go=face][data-what="'+i+'"]')}});
      if(focus)veil.querySelector(focus).focus({preventScroll:true});
    }
    function locker(focus){
      menuBack=home;
      panel('<div class="tt-menu"><h3>Paddle and table</h3><div class="tt-paddles">'+Object.entries(PADDLES).map(([k,p])=>'<button type="button" class="tt-paddle" data-go="paddle" data-what="'+k+'" aria-pressed="'+(my.paddle===k)+'"'+(hasPaddle(k)?'':' disabled')+'><canvas data-paddle="'+k+'" width="120" height="150"></canvas><small>'+(hasPaddle(k)?p.label:'Beat '+FACES[k].name)+'</small></button>').join('')+'</div>'+
        '<div class="tt-row">'+seg('table',my.table,Object.entries(TABLES).map(([k,v])=>[k,v.label]))+seg('help',my.help?'on':'off',[['on','Aim help'],['off','No help']])+'</div><div class="tt-row"><button type="button" class="chip" data-go="back">Back</button></div></div>',
        {paddle:k=>{my.paddle=k;keep('paddle');tone([523,784],.06);locker('[data-what='+k+']')},table:k=>{my.table=k;keep('table');layout();locker('[data-what='+k+']')},help:v=>{my.help=v==='on';keep('help');locker('[data-go=help][data-what='+v+']')},back:home});
      if(focus)veil.querySelector(focus).focus({preventScroll:true});
    }
    const HOW=()=>'<ul class="tt-how">'+(touch?'<li><b>Move</b> with your finger. The paddle stays a little above it.</li><li><b>Swipe</b> through the ball: up hits hard, down puts spin on it, sideways aims.</li><li><b>Tap</b> to serve.</li>'
      :'<li><b>Move</b> with the mouse, '+wasd+' or '+arrows+'. All three always work.</li><li>The paddle hits by itself. The ball goes <b>where your paddle is moving</b>.</li><li>Swing <b>up</b> for a fast shot. Pull <b>down</b> for a slow one with backspin.</li><li>Smash the <b>high</b> balls. A hard shot from low down stays slower, or lands in the net.</li>')+
      '<li>The ring shows where the ball will come. Green means you reach it.</li><li>First to 11, two points ahead. Two serves each, then one each from 10 : 10.</li></ul>';
    function howTo(back){menuBack=back;panel('<div class="tt-menu"><h3>How to play</h3>'+HOW()+'<div class="tt-row"><button type="button" class="primary" data-go="back">Got it</button></div></div>',{back})}

    // ---- starting, pausing, leaving
    function play(next){
      menuBack=null;newMatch(next);state='play';veil.hidden=true;veil.innerHTML='';hud.hidden=false;pauseButton.hidden=false;pauseButton.textContent='Pause';
      const faces=two()?my.faces:[null,setup.kind==='rally'?'duck':setup.rival];
      for(const i of [0,1]){$('#ttFace'+i).innerHTML=faces[i]?face(faces[i]):avatar(person().avatar);$('#ttName'+i).innerHTML=setup.kind==='rally'&&i?'':nameOf(i)+(two()&&!touch?'<small>'+(i?'Arrow keys':'WASD')+'</small>':'')}
      drawPigs(hud);hud.dataset.kind=setup.kind;box.dataset.kind=setup.kind;board();serveTip();tone([440,660],.07);
      if(setup.kind!=='two'&&!book.count('won')&&!book.count('lost')&&match.players[match.server].bot)showTip(touch?'Drag to move. Swipe through the ball to hit it.':'Move with the mouse, '+cap('W')+cap('A')+cap('S')+cap('D')+' or the arrow keys.',5200);
      $('#gameName').focus({preventScroll:true});last=performance.now();request();
    }
    function pause(){
      if(state!=='play')return;
      state='paused';held.clear();steer();tone([523,392],.08);
      panel('<div class="tt-menu"><h3>Paused</h3>'+HOW()+'<div class="tt-row"><button type="button" class="primary" data-go="resume">Resume</button><button type="button" class="chip" data-go="again">Start over</button><button type="button" class="chip" data-go="menu">Menu</button></div></div>',{resume,again:()=>play(setup),menu:home});
      hud.hidden=false;pauseButton.hidden=true;
    }
    function resume(){
      if(state!=='paused')return;
      veil.hidden=true;veil.innerHTML='';pauseButton.hidden=false;state='play';last=performance.now();
      // In the middle of a rally nobody is ready right away.
      count3=match.phase==='rally'||match.phase==='toss'?1.5:0;$('#gameName').focus({preventScroll:true});request();
    }
    const request=()=>{if(!raf&&!gone)raf=requestAnimationFrame(frame)};
    function frame(t){
      raf=0;if(gone||state==='paused')return;
      const real=(t-last)/1000,dt=clamp(real,0,.05);last=t;
      if(count3>0){const n=Math.ceil(count3*2);count3-=dt;if(Math.ceil(count3*2)!==n||call.dataset.n!==String(n)){call.dataset.n=n;shout(String(n),'#fff')}if(count3<=0){call.classList.remove('is-on');call.dataset.n=''}}
      else if(dt>0&&!(setup.kind==='demo'&&calm())){const events=match.step(dt);for(const e of events)happened(e);if(setup.kind==='demo'&&match.phase==='over')newMatch({kind:'demo'})}
      paint(dt);
      // Too slow for a while? Then draw with fewer pixels, from the next serve on.
      if(real>0&&real<.4){slow.sum+=real;if(++slow.n>=90){if(slow.sum/slow.n>.0235&&slow.k>.5){slow.k*=.8;slow.redo=true;if(setup.kind==='demo'){slow.redo=false;layout()}}slow.sum=slow.n=0}}
      request();
    }
    pauseButton.onclick=()=>pause();
    on(document,'visibilitychange',()=>{if(document.hidden)pause()});
    on(window,'blur',()=>pause());
    const watch=new ResizeObserver(()=>layout());watch.observe(area);
    // The lettering on the boards and the characters may arrive a moment after the game.
    document.fonts&&document.fonts.ready.then(()=>{if(!gone){views.forEach(v=>v.view.repaint());layout()}});
    ORDER.forEach(TennisView.person);
    newMatch({kind:'demo'});home();last=performance.now();request();
    return ()=>{gone=true;cancelAnimationFrame(raf);clearTimeout(callTimer);clearTimeout(tipTimer);watch.disconnect();views.forEach(v=>v.off.abort())};
  };
})();
