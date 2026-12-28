// Table tennis: the table, the ball, the rules and the computer players. No page, no saves and no clock of its own.
// step(seconds) moves the match on and hands back what happened, so the tests can play thousands of points in Node.
//
// Everything is in meters. x goes right, y goes up, z goes away from player one. The top of the table is y = 0 and the net
// stands at z = 0. Each player thinks in their own view, turned around for player two: u is to the right, w is ahead, and
// the player's own half of the table is the one with w below zero.
const Tennis=(()=>{
  // The sizes of a real table, net and ball.
  const HALF=1.37,SIDE=.7625,NET=.1525,POST=.915,BALL=.02,FLOOR=-.76,G=9.81;
  // What spin does: topspin pulls the ball down (LIFT), sidespin bends its way (CURVE). In meters per second, per second.
  const LIFT=4.6,CURVE=2.4,STEP=1/240;
  const clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v,mix=(a,b,t)=>a+(b-a)*t;

  // The rivals, from the first one to the last. sight: how far off they judge the ball (meters). legs: how fast they run.
  // wait: how long they need to react. miss: how often a normal shot goes wrong. attack, brain and cut: how often they hit
  // hard, play where you are not, and chop. pace: 0 plays slowly, 1 as fast as the table allows.
  const RIVALS=[
    {id:'duck',sight:.13,legs:1.25,wait:.36,miss:.13,attack:.04,brain:.05,cut:.04,pace:0},
    {id:'love',sight:.1,legs:1.6,wait:.32,miss:.095,attack:.1,brain:.2,cut:.4,pace:.12},
    {id:'pig',sight:.09,legs:1.8,wait:.29,miss:.09,attack:.5,brain:.25,cut:.02,pace:.34},
    {id:'star',sight:.06,legs:2.2,wait:.25,miss:.062,attack:.3,brain:.62,cut:.2,pace:.5},
    {id:'rage',sight:.06,legs:2.4,wait:.23,miss:.075,attack:.66,brain:.5,cut:.05,pace:.68},
    {id:'shush',sight:.042,legs:2.8,wait:.19,miss:.042,attack:.55,brain:.8,cut:.22,pace:.86}
  ];

  // ---- the ball
  const turn=b=>{b.ax=CURVE*b.side;b.ay=-(G+LIFT*b.spin)};
  // One small step. Returns what the ball ran into: '', 'table', 'net', 'cord' (it clipped the top of the net) or 'floor'.
  function fly(b,dt){
    const y0=b.y,z0=b.z;
    b.x+=b.vx*dt+.5*b.ax*dt*dt;b.y+=b.vy*dt+.5*b.ay*dt*dt;b.z+=b.vz*dt;
    b.vx+=b.ax*dt;b.vy+=b.ay*dt;
    if(z0<0!==b.z<0&&Math.abs(b.x)<POST){
      const y=y0+(b.y-y0)*z0/(z0-b.z);
      if(y>0&&y-BALL<NET-.014){
        b.z=z0<0?-.03:.03;b.vz*=-.07;b.vx*=.25;b.vy=Math.min(b.vy,0)*.2;b.spin=b.side=0;turn(b);return 'net';
      }
      if(y>0&&y-BALL<NET+.003){b.vz*=.6;b.vx*=.8;b.vy=Math.max(.75,b.vy*.4);b.spin*=.4;b.side*=.4;turn(b);return 'cord'}
    }
    if(b.vy<0&&b.y<=BALL&&y0>-BALL&&Math.abs(b.x)<=SIDE+.01&&Math.abs(b.z)<=HALF+.01){
      const s=b.spin;
      b.y=2*BALL-b.y;b.vy*=-.87;b.vz*=s>0?.92+.11*s:.92+.22*s;b.vx=b.vx*.94+b.side*.5;
      b.spin*=.62;b.side*=.5;turn(b);return 'table';
    }
    if(b.vy<0&&b.y<=FLOOR+BALL){b.y=FLOOR+BALL;b.vy*=-.62;b.vx*=.7;b.vz*=.7;b.spin=b.side=0;turn(b);return 'floor'}
    return '';
  }
  // The way from here to a landing spot in T seconds, in the hitter's own view. over: how far it clears the net.
  function path(u,y,w,tu,tw,T,spin,side){
    const ay=-(G+LIFT*spin),vy=(BALL-y-.5*ay*T*T)/T,vw=(tw-w)/T,t=-w/vw;
    return {vu:(tu-u)/T-.5*CURVE*side*T,vy,vw,over:y+vy*t+.5*ay*t*t-NET-BALL};
  }
  // A serve has to touch the server's own half first. This tries bounce spots and speeds and keeps the best way to tw.
  function servePath(u,y,w,tu,tw,quick,spin){
    let best=null,rate=Infinity;
    for(let own=-1.2;own<=-.35;own+=.05)for(let T=.1;T<=.34;T+=.01){
      const b={x:u,y,z:w,vx:0,vy:(BALL-y+.5*(G+LIFT*spin)*T*T)/T,vz:(own-w)/T,spin,side:0};
      if(b.vy>1.2)continue;
      turn(b);let first=0,low=9,t=0;
      while(t<1.6){
        const hit=fly(b,1/120);t+=1/120;
        if(hit==='net'||hit==='cord'||hit==='floor'){low=-1;break}
        if(Math.abs(b.z)<.05)low=Math.min(low,b.y-BALL-NET);
        if(hit==='table'){if(first)break;if(b.z>0){low=-1;break}first=t}
      }
      if(low<.02||b.z<.12||b.z>HALF-.04)continue;
      const r=Math.abs(b.z-tw)*3+Math.abs(t-quick)*2.2+low*.6;
      if(r<rate){rate=r;best={T,own,vy:(BALL-y+.5*(G+LIFT*spin)*T*T)/T,vw:(own-w)/T,vu:(tu-u)/t}}
    }
    return best;
  }

  function create(o={}){
    const rnd=o.random||Math.random;
    const bell=()=>{let s=0;for(let i=0;i<6;i++)s+=rnd();return (s-3)*1.414};
    const player=i=>{
      const p={i,s:i?-1:1,bot:null,u:0,w:-1.6,y:.16,vu:0,vw:0,reach:.2,input:{},sweep:0,push:0,swing:9,hits:0,plan:null,wait:0};
      const who=(o.players||[])[i];if(who&&typeof who==='object')p.bot=who;
      return p;
    };
    const M={to:o.to||11,best:o.best||1,mode:o.mode||'match',points:[0,0],games:[0,0],sets:[],first:o.first?1:0,server:0,phase:'serve',clock:0,
      players:[player(0),player(1)],ball:{x:0,y:.2,z:-1.5,vx:0,vy:0,vz:0,ax:0,ay:0,spin:0,side:0},by:0,own:0,far:0,serving:true,touched:false,
      rally:0,longest:0,fastest:0,aces:[0,0],smashes:[0,0],winner:-1,heat:0};
    M.server=M.first;
    let events=[];
    const say=(type,more)=>{events.push({type,...more})};
    const other=p=>M.players[1-p.i];
    const uOf=(p,b=M.ball)=>b.x*p.s,wOf=(p,b=M.ball)=>b.z*p.s;

    // ---- hitting
    function send(p,f,spin,side){
      const b=M.ball;b.vx=f.vu*p.s;b.vy=f.vy;b.vz=f.vw*p.s;b.spin=spin;b.side=side*p.s;turn(b);
      M.by=p.i;M.own=M.far=0;M.touched=false;p.swing=0;p.hits++;
      const speed=Math.hypot(b.vx,b.vy,b.vz);
      M.fastest=Math.max(M.fastest,speed);
      return speed;
    }
    // shot: aim -1 to 1 (left to right), power 0 to 1, cut 0 to 1, off: how far from the middle of the paddle, wild: a mistake.
    function strike(p,shot){
      const b=M.ball,u=uOf(p),w=wOf(p),power=clamp(shot.power,0,1),cut=clamp(shot.cut,0,1),high=clamp((b.y-.06)/.3,0,1);
      const off=clamp(shot.off||0,-1,1),err=.012+.075*off*off*off*off+.02*power*(1-high)+(shot.err||0);
      let tu=clamp(shot.aim,-1.04,1.04)*(SIDE-.09),tw=.84+.24*power-.3*cut+bell()*.05;
      let T=mix(.6,mix(.4,.27,high),power)+.1*cut+(shot.slow||0),spin=clamp(.12+.8*power-1.05*cut,-1,1),room=mix(.07,.025,power);
      // A ball with heavy topspin jumps off the paddle, one with backspin drops. Countering it takes some swing.
      tw+=clamp(b.spin,-1,1)*.16*(1-power)*(1-cut);
      if(shot.wild==='long')tw=HALF+.12+rnd()*.35;
      if(shot.wild==='wide')tu=(tu<0||!tu&&rnd()<.5?-1:1)*(SIDE+.08+rnd()*.2);
      const side=clamp(shot.aim,-1,1)*(.25+.5*cut);
      // Whoever does not aim cannot be sure where the ball goes. Without this, two people who do nothing would play forever.
      if(!p.bot)tu+=bell()*.11*(1-Math.min(1,Math.abs(shot.aim)));
      let f=path(u,b.y,w,tu,tw,T,spin,side);
      while(f.over<room&&T<1.1){T+=.01;f=path(u,b.y,w,tu,tw,T,spin,side)}
      if(shot.wild==='net')f.vy-=(f.over+.05+rnd()*.05)*f.vw/-w;
      f.vy*=1+bell()*err;f.vw*=1+bell()*err*.7;f.vu+=bell()*err*2;
      M.rally++;M.serving=M.cord=M.netted=false;
      const speed=send(p,f,spin,side),smash=power>.55&&speed>7.6;
      M.smash=smash;if(smash)M.smashes[p.i]++;
      say('hit',{by:p.i,speed,power,cut,smash});
    }
    function serveNow(p){
      const b=M.ball,shot=p.shot||{aim:0,power:0,cut:0},fast=shot.power>.4,short=shot.cut>.4;
      const spin=fast?.55:short?-.8:.1,tw=fast?1.12:short?.42:.78;
      const f=servePath(uOf(p),b.y,wOf(p),clamp(shot.aim,-1,1)*(SIDE-.14)*(short?.8:1),tw,fast?.5:short?.72:.66,spin)||{vu:0,vy:-1,vw:4.4};
      f.vu+=bell()*.03;f.vw*=1+bell()*(shot.err||.006);
      M.phase='rally';M.serving=true;M.cord=false;M.rally=1;M.smash=false;
      say('hit',{by:p.i,speed:send(p,f,spin,0),power:shot.power,cut:shot.cut,serve:true});
    }

    // ---- where will the ball be? Looks ahead with the same rules the real ball follows.
    function foresee(p){
      const b={...M.ball};let far=M.far,own=M.own,t=0,best=null,rate=-Infinity;
      while(t<2.2){
        const hit=fly(b,1/120);t+=1/120;const w=wOf(p,b);
        if(hit==='net'||hit==='floor')break;
        if(hit==='table'){if(w<0){if(++far>1)break}else if(++own>(M.serving?1:0))break}
        if(!far||w>-.35)continue;
        if(b.y<.015&&b.vy<0||w<-2.15)break;
        const r=-Math.abs(b.y-.25)*1.1-Math.abs(w+1.5)*.55;
        if(r>rate){rate=r;best={u:uOf(p,b),w,y:b.y,t}}
      }
      return best;
    }

    // ---- moving
    const incoming=p=>M.phase==='rally'&&M.by!==p.i&&!M.touched;
    function glide(p,u,w,top,dt){
      const pull=22*dt;
      const du=clamp((u-p.u)/.07,-top,top),dw=clamp((w-p.w)/.09,-top*.8,top*.8);
      p.vu+=clamp(du-p.vu,-pull,pull);p.vw+=clamp(dw-p.vw,-pull,pull);
    }
    function human(p,dt){
      const i=p.input;
      if(i.point){   // mouse or finger: the paddle goes where it points
        const k=1-Math.exp(-dt/.022),v0=p.u,w0=p.w;
        p.u+=clamp((clamp(i.point.u,-1.3,1.3)-p.u)*k,-14*dt,14*dt);p.w+=clamp((clamp(i.point.w,-2.1,-.55)-p.w)*k,-14*dt,14*dt);
        p.vu=(p.u-v0)/dt;p.vw=(p.w-w0)/dt;
        const s=1-Math.exp(-dt/.05);p.sweep+=(clamp(p.vu/2.1,-1,1)-p.sweep)*s;p.push+=(clamp(p.vw/1.7,-1,1)-p.push)*s;
        return;
      }
      const dx=i.dx||0,dz=i.dz||0,pull=34*dt,s=1-Math.exp(-dt/.035),plan=incoming(p)?foresee1(p):null,u0=p.u,keep=p.reach*.6;
      p.vu+=clamp(dx*2.9-p.vu,-pull,pull);
      // Without W or S the paddle finds the right distance to the table by itself.
      let vw=dz*1.9;
      if(!dz)vw=clamp(((plan?plan.w:-1.55)-p.w)/.1,-2.1,2.1);
      p.vw+=clamp(vw-p.vw,-pull,pull);
      p.sweep+=(dx-p.sweep)*s;p.push+=(dz-p.push)*s;
      p.u=clamp(p.u+p.vu*dt,-1.3,1.3);p.w=clamp(p.w+p.vw*dt,-2.1,-.55);
      // Keys do two jobs, running and aiming. After the bounce a paddle that has reached the ball stays with it, so that a
      // key held down aims the shot and does not run past the ball.
      if(plan&&M.far&&Math.abs(plan.u-u0)<=keep)p.u=clamp(p.u,plan.u-keep,plan.u+keep);
    }
    // Looking ahead costs a little, so it is done once per shot and once more after the bounce.
    function foresee1(p){const key=M.players[0].hits*1e3+M.players[1].hits*4+M.far+(M.cord?2:0);if(p.key!==key){p.key=key;p.plan=foresee(p)}return p.plan}
    function bot(p,dt){
      const r=p.bot;let u=-other(p).u*.12,w=-1.58;
      if(incoming(p)){
        const key=M.players[0].hits*1e3+M.players[1].hits*4+M.far+(M.cord?2:0);
        if(p.key!==key){
          const fresh=!M.far;p.key=key;p.next=foresee(p);if(fresh)p.wait=r.wait*(.8+rnd()*.4);else p.wait=Math.min(Math.max(p.wait,0),.05);
          if(p.next)p.next.u+=bell()*r.sight*(fresh?1:.45);
        }
        p.wait-=dt;if(p.wait<=0)p.plan=p.next;
        if(p.plan){u=p.plan.u;w=p.plan.w}else{u=p.u;w=p.w}
      }else p.plan=null;
      glide(p,u,w,p.swing<.12?r.legs*.3:r.legs,dt);
      p.u=clamp(p.u+p.vu*dt,-1.3,1.3);p.w=clamp(p.w+p.vw*dt,-2.1,-.55);
    }
    // What a computer player does with a ball it reached.
    function choose(p,off){
      const r=p.bot,b=M.ball,foe=other(p),pace=Math.hypot(b.vx,b.vz),hot=M.mode==='rally'?M.heat:0;
      if(M.mode==='rally')return {aim:(rnd()*2-1)*mix(.35,1,hot),power:hot>.25&&rnd()<hot*.7?hot:0,cut:hot>.3&&rnd()<.14?.8:0,off:0,slow:mix(.14,-.1,hot)};
      const hard=(pace>6.5?.05:0)+(pace>9?.06:0)+Math.abs(off)*Math.abs(off)*.1+Math.abs(b.spin)*.03;
      // Both look at the net from their own end: what is right for one is left for the other.
      const shot={off,aim:rnd()<r.brain?(Math.abs(foe.u)<.12?rnd()<.5:foe.u<0)?-(.5+rnd()*.45):.5+rnd()*.45:(rnd()*2-1)*.7,power:0,cut:0,slow:.13*(1-r.pace)};
      if(b.y>.27&&rnd()<r.attack+.15*r.pace)shot.power=mix(.45,1,r.pace*(.6+rnd()*.4));
      else if(rnd()<r.attack*.55)shot.power=mix(.15,.75,r.pace);
      else if(rnd()<r.cut)shot.cut=.5+rnd()*.5;
      if(rnd()<r.miss*(1+shot.power*.7)+hard*(1-r.pace*.55)){const k=rnd();shot.wild=k<.45?'net':k<.82?'long':'wide'}
      return shot;
    }

    // ---- the rules
    function award(to,why){
      if(M.phase==='point'||M.phase==='over')return;
      const ace=why==='miss'&&M.rally===1;
      M.phase='point';M.clock=0;M.touched=true;M.longest=Math.max(M.longest,M.rally);
      if(ace)M.aces[to]++;
      if(M.mode==='rally'){say('point',{to,why,rally:M.rally,ace});return}
      M.points[to]++;say('point',{to,why,rally:M.rally,ace,smash:M.smash&&M.by===to});
    }
    const nextServer=()=>{const sum=M.points[0]+M.points[1],deuce=Math.min(...M.points)>=M.to-1;return (M.first+(deuce?sum:Math.floor(sum/2)))%2};
    // Is the next point the last one of the game, and of the match? Returns whose it would be, or -1.
    function pointFor(){for(const i of [0,1]){const a=M.points[i]+1,b=M.points[1-i];if(a>=M.to&&a-b>=2)return {who:i,match:M.games[i]+1>M.best/2}}return null}
    function ready(){
      M.phase='serve';M.clock=0;M.serving=true;M.touched=false;M.own=M.far=0;M.cord=false;M.server=M.mode==='rally'?1:nextServer();
      const p=M.players[M.server];p.shot=null;p.delay=.75+rnd()*.5;hold();say('ready',{by:M.server});
    }
    function hold(){
      const p=M.players[M.server],b=M.ball;
      b.x=(p.u-.19)*p.s;b.y=.15;b.z=(p.w+.05)*p.s;b.vx=b.vy=b.vz=b.spin=b.side=0;turn(b);
    }
    function settle(){
      if(M.mode==='rally'){M.phase='over';M.winner=1;say('match',{to:1});return}
      const lead=M.points[0]>M.points[1]?0:1,a=M.points[lead],b=M.points[1-lead];
      if(a<M.to||a-b<2){ready();return}
      M.games[lead]++;M.sets.push([...M.points]);
      if(M.games[lead]>M.best/2){M.phase='over';M.winner=lead;say('match',{to:lead});return}
      M.phase='break';M.clock=0;say('game',{to:lead,score:[...M.points]});
    }
    function landed(){
      const side=M.ball.z<0?0:1,hitter=M.by,foe=1-hitter;
      say('bounce',{side,x:M.ball.x,z:M.ball.z,speed:Math.abs(M.ball.vy),spin:M.ball.spin});
      if(M.phase!=='rally')return;
      if(side===hitter){
        if(M.far)return award(hitter,'miss');                      // it came back over by itself
        if(M.serving&&!M.own){M.own=1;return}
        return award(foe,M.netted?'net':M.serving?'serve':'short');
      }
      if(M.serving&&!M.own)return award(foe,'serve');
      if(M.serving&&M.cord&&!M.far){M.phase='let';M.clock=0;M.touched=true;return say('let',{by:hitter})}
      if(++M.far>1)award(hitter,'miss');
    }
    function contact(p){
      if(!incoming(p)||M.far!==1)return;
      const b=M.ball,w=wOf(p),off=(uOf(p)-p.u)/p.reach;
      if(Math.abs(off)>1||b.y>1.05||b.y<-.1||w<p.w-.3)return;
      // The ball is at the paddle, or it is just in front and about to drop: then the arm goes a little further.
      if(w>p.w+.02&&!(w<p.w+.34&&b.vy<0&&b.y<.07))return;
      p.y=clamp(b.y,.03,.9);
      strike(p,p.bot?choose(p,off):{aim:p.sweep*.92+off*.16,power:Math.max(0,p.push),cut:Math.max(0,-p.push),off,err:M.easy?-.006:0});
    }
    function tick(dt){
      const [a,b]=M.players;
      for(const p of M.players){
        p.bot?bot(p,dt):human(p,dt);p.swing+=dt;
        const y=incoming(p)&&M.far?clamp(M.ball.y,.04,.8):.16;p.y+=(y-p.y)*(1-Math.exp(-dt/.05));
      }
      M.clock+=dt;
      if(M.phase==='serve'){
        const p=M.players[M.server];p.u=clamp(p.u,-.62,.62);p.w=clamp(p.w,-1.75,-1.5);hold();
        if(p.bot&&M.clock>p.delay){const r=p.bot,k=rnd();toss(M.server,{aim:(rnd()*2-1)*(.3+.65*r.brain),power:k<r.attack*.6?1:0,cut:k>1-r.cut*.8?1:0})}
        return;
      }
      if(M.phase==='toss'){
        const p=M.players[M.server],t=M.clock/.46;p.u=clamp(p.u,-.62,.62);p.w=clamp(p.w,-1.75,-1.5);
        M.ball.x=(p.u-.19*(1-t)*(1-t))*p.s;M.ball.z=(p.w+.05+.03*t)*p.s;M.ball.y=.15+.02*t+.4*4*t*(1-t);
        if(t>=1){M.ball.y=.17;if(!p.bot)p.shot={aim:p.sweep,power:Math.max(0,p.push,p.shot.power),cut:Math.max(0,-p.push,p.shot.cut)};if(p.shot.power>.4)p.shot.cut=0;serveNow(p);M.netted=false}
        return;
      }
      const hit=fly(M.ball,dt);
      if(hit==='net'){M.netted=true;say('net',{})}else if(hit==='cord'){M.cord=true;say('cord',{})}
      else if(hit==='table')landed();
      else if(hit==='floor'){say('floor',{speed:Math.abs(M.ball.vy)});if(M.phase==='rally')fallen()}
      if(M.phase==='rally'){
        contact(a);contact(b);
        if(M.ball.y<-.16)fallen();
      }else if(M.phase==='point'&&M.clock>1.35)settle();
      else if(M.phase==='let'&&M.clock>1.1)ready();
      else if(M.phase==='break'&&M.clock>2.4){M.points=[0,0];M.first=1-M.first;ready()}
    }
    // The ball is below the table. Whoever had to do something with it last lost the point.
    function fallen(){
      if(M.far)award(M.by,'miss');else award(1-M.by,M.netted?'net':M.serving?'serve':'out');
    }
    // The server lets go of the ball. A person can still move and aim until the paddle meets it.
    function toss(i,shot={}){
      if(M.phase!=='serve'||i!==M.server)return false;
      M.players[i].shot={aim:shot.aim||0,power:shot.power||0,cut:shot.cut||0};M.phase='toss';M.clock=0;say('toss',{by:i});return true;
    }
    function step(seconds){
      events=[];
      const n=Math.max(1,Math.round(seconds/STEP));
      for(let i=0;i<n&&M.phase!=='over';i++){
        if(M.mode==='rally')M.heat=clamp((M.players[0].hits-1)/55,0,1);
        tick(seconds/n);
      }
      return events;
    }
    if(M.mode==='rally'&&!M.players[1].bot)M.players[1].bot={id:'coach',sight:0,legs:9,wait:0,miss:0,attack:0,brain:0,cut:0,pace:.5};
    if(M.mode==='rally')M.players[1].reach=.5;
    ready();events=[];
    return Object.assign(M,{step,toss,pointFor,foresee:i=>foresee1(M.players[i])});
  }
  return {create,RIVALS,fly,path,servePath,HALF,SIDE,NET,POST,BALL,FLOOR};
})();
