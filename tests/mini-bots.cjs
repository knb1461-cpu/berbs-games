// Players made of code for the mini games. The rule tests let them play thousands of steps without a page; the same ones can be
// put into a page. A bot gets a round and the number of its player, and gives back a function that is called again and again.
// Nothing in here may use anything from outside this one function.
module.exports=function bots(){
  // Holds or lets go of a key, and only says so when something changes.
  const keys=(r,p)=>{const now={};return (a,on)=>{if(!!now[a]!==!!on){now[a]=on;if(on)r.press(a,p,'bot-'+a);else r.lift('bot-'+a,p)}}};
  const toward=(key,dx,dy,near=6)=>{key('left',dx<-near);key('right',dx>near);if(dy!==undefined){key('up',dy<-near);key('down',dy>near)}};

  // Takes the shortest way to the grape, as long as there is enough room behind it. Otherwise the way with the most room.
  function snake(r,p){
    const ROUND=r.mode.id==='loop',WAYS=[['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]];let last=-1;
    return ()=>{
      const k=r.sim.peek(),s=k.list[p];if(!s||s.hit||s.turns.length||s.body[0]===last)return;last=s.body[0];
      const {W,H}=k,bad=new Set([...k.list.flatMap(o=>o.body.slice(0,-1)),...k.walls]),goal=k.gold&&!r.two?k.gold.at:k.food;
      const to=(c,dx,dy)=>{let x=c%W+dx,y=Math.floor(c/W)+dy;if(ROUND){x=(x+W)%W;y=(y+H)%H}return x<0||y<0||x>=W||y>=H||bad.has(y*W+x)?-1:y*W+x};
      const spread=(from,most=1e9)=>{const far=new Map([[from,0]]),todo=[from];for(const c of todo){if(far.size>=most)break;for(const [,dx,dy] of WAYS){const n=to(c,dx,dy);if(n>=0&&!far.has(n)){far.set(n,far.get(c)+1);todo.push(n)}}}return far};
      const far=spread(goal),need=Math.min(150,s.body.length+5);
      const ways=WAYS.filter(([,dx,dy])=>dx!==-s.dir[0]||dy!==-s.dir[1]).map(([a,dx,dy])=>{const n=to(last,dx,dy);if(n<0)return {a,n:1e6};const room=spread(n,need).size;return {a,n:(far.has(n)?far.get(n):900)+(room<need?2000-room:0)}}).sort((a,b)=>a.n-b.n);
      r.sim.input(ways[0].a,p);
    };
  }
  // Knows where a jump comes down. miss: how often, out of one, it does not see what is coming.
  function dash(r,p,miss=0){
    const key=keys(r,p),blind=new Set(),seen=new Set(),G=1390;
    return ()=>{
      const k=r.sim.peek(),d=k.runners[p];if(!d||d.dead)return;
      const list=k.list.filter(o=>!o.gone[p]&&(o.lane===undefined||o.lane===p)&&['cone','fence','hole','pig'].includes(o.t)&&o.x+o.w-k.dist>104).sort((a,b)=>a.x-b.x);
      for(const o of list)if(!seen.has(o)){seen.add(o);if(Math.random()<miss)blind.add(o)}
      const next=list.find(o=>!blind.has(o)),up=338-d.y,rise=-d.vy,high=(t,h=up,v=rise)=>h+v*t-G/2*t*t;if(!next){key('down',false);return}
      const from=(next.x-k.dist-144)/k.speed,to=(next.x+next.w-k.dist-104)/k.speed,air=(rise+Math.sqrt(rise*rise+2*G*Math.max(0,up)))/G;
      if(next.t==='pig'){key('down',from<.14&&(d.jumps===0||air>from));return}
      if(next.t==='hole'){
        const a=(next.x-k.dist-124)/k.speed,b=(next.x+next.w-k.dist-134)/k.speed;key('down',false);
        if(d.jumps===0){if(a<.03)r.sim.input('up',p)}
        else if(air>a&&air<b){if(d.jumps===1&&rise<0&&up<34)r.sim.input('up',p);else if(d.jumps===2&&a>.05)key('down',true)}
        return;
      }
      key('down',false);const over=next.h-6,clear=(h,v)=>Math.min(high(Math.max(0,from),h,v),high(to,h,v))>over;
      if(d.jumps===0){if(from<.4&&from<Math.max(.05,(583-Math.sqrt(583*583-2*G*over))/G+.035))r.sim.input('up',p)}
      else if(d.jumps===1&&rise<0&&from<.3&&!clear(up,rise)&&(clear(up,503)||from<.12))r.sim.input('up',p);
      else if(d.jumps===2&&air>from-.22&&!clear(up,rise))key('down',true);
    };
  }
  // Clicks the pig that has the least time left. every: seconds between two clicks.
  function pig(r,p,every=.55){
    if(r.two){const key=keys(r,p);return ()=>{const k=r.sim.peek(),h=k.hands[p],q=k.list.filter(o=>!o.out&&o.what!=='duck').sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];if(q)toward(key,q.x-h.x,q.y-h.y,8)}}
    let last=0;return ()=>{if(r.time-last<every)return;const q=r.sim.peek().list.filter(o=>!o.out&&o.what!=='duck'&&o.age>.2).sort((a,b)=>a.life-b.life)[0];if(q){last=r.time;r.sim.pointer('down',q.x,q.y,1,true)}};
  }
  // Tries every place for the shape and takes the flattest one without holes. every: seconds between two key presses.
  function stack(r,p,every=.05){
    let last=0,plan=null,of=null;const turn=a=>{const h=Math.max(...a.map(v=>v[1]))+1;return a.map(([x,y])=>[h-1-y,x])},same=(a,b)=>a.every(([x,y],i)=>x===b[i][0]&&y===b[i][1]);
    return ()=>{
      const k=r.sim.peek(),s=k.sides[p],{W,H}=k,u=s.unit;if(!u||s.dead||r.time-last<every)return;last=r.time;
      if(of!==u){
        of=u;let best=1e9,a=u.a;plan=null;
        for(let t=0;t<4;t++,a=turn(a))for(let x=0;x<W;x++){
          let y=-2;if(!k.fits(s,a,x,y))continue;while(k.fits(s,a,x,y+1))y++;
          const on=s.cells.map(q=>q.map(Boolean));a.forEach(([i,j])=>{if(y+j>=0)on[y+j][x+i]=true});const left=on.filter(q=>!q.every(Boolean)),full=H-left.length;while(left.length<H)left.unshift(Array(W).fill(false));
          let holes=0,sum=0,rough=0,was=-1;for(let i=0;i<W;i++){let top=left.findIndex(q=>q[i]);if(top<0)top=H;sum+=H-top;if(was>=0)rough+=Math.abs(top-was);was=top;for(let j=top;j<H;j++)if(!left[j][i])holes++}
          const n=holes*7.5+sum*.5+rough*.9-full*4+(y<0?60:0);if(n<best){best=n;plan={a,x}}
        }
      }
      if(!plan){r.sim.input('act',p);return}
      if(!same(u.a,plan.a))r.sim.input('up',p);else if(u.x!==plan.x)r.sim.input(u.x>plan.x?'left':'right',p);else r.sim.input('act',p);
    };
  }
  // Goes where the ball will come down. miss: how many units it is off, at random.
  function blitz(r,p,miss=30){
    const key=keys(r,p);let off=0,was=0;
    return ()=>{
      const k=r.sim.peek(),q=k.bats[p],mine=k.balls.filter(b=>b.on<0&&b.vy*q.up<0).sort((a,b)=>Math.abs(a.y-q.y)/Math.abs(a.vy)-Math.abs(b.y-q.y)/Math.abs(b.vy))[0],gift=k.gifts.find(o=>Math.abs(o.y-q.y)<150);
      let x=q.x;if(mine){const t=Math.abs((q.y-mine.y)/mine.vy);x=mine.x+mine.vx*t;const w=r.w-16;x=Math.abs(((x-8)%(2*w)+2*w)%(2*w));x=(x>w?2*w-x:x)+8;if(Math.sign(mine.vy)!==was)off=(Math.random()-.5)*2*miss;was=Math.sign(mine.vy);if(t>.5&&gift)x=gift.x;else x+=off}else if(gift)x=gift.x;else was=0;
      toward(key,x-q.x,undefined,9);
    };
  }
  // Looks at nine places around the ship and goes to the one that is safest and still in line with something to shoot.
  function patrol(r,p){
    const key=keys(r,p);
    return ()=>{
      const k=r.sim.peek(),s=k.ships[p];if(s.dead)return;const {w,h}=r;
      const danger=(x,y)=>{
        let n=0;for(const f of k.foes)for(const t of [.06,.25,.5]){const d=Math.hypot(f.x+(f.k==='ufo'||f.boss?0:f.dx)*t-x,f.y+(f.k==='diver'&&!f.go?0:f.v)*t-y)-f.r-17;if(d<42)n+=(42-d)*(d<6?9:1.5)}
        for(const q of k.fire)for(const t of [.05,.2,.38]){const d=Math.hypot(q.x+q.dx*t-x,q.y+q.dy*t-y)-17;if(d<26)n+=(26-d)*(d<3?9:1.6)}return n;
      };
      const gem=k.gems.find(q=>q.y>h*.3),foe=k.foes.filter(f=>f.y<s.y-60).sort((a,b)=>(b.boss?-1:b.y)-(a.boss?-1:a.y))[0],gx=gem?gem.x:foe?foe.x+(foe.dx||0)*.3:w/2;let best=1e9,go=[0,0];
      for(const dx of [-1,0,1])for(const dy of [-1,0,1]){const x=s.x+dx*62,y=s.y+dy*52;if(x<20||x>w-20||y<h*.4||y>h-28)continue;const n=danger(x,y)+danger(s.x+dx*28,s.y+dy*24)+Math.abs(x-gx)*.13+Math.abs(y-(h-80))*.05;if(n<best){best=n;go=[dx,dy]}}
      toward(key,go[0]*20,go[1]*20,6);if(danger(s.x,s.y)>330&&s.bombs)r.sim.input('act',p);
    };
  }
  // Tries a handful of plans on a copy of its ship, several times a second, and follows the best one.
  function lander(r,p){
    const key=keys(r,p),limit=(x,a,b)=>Math.max(a,Math.min(b,x)),D=1/40,TOP=r.two?46:64,hurry=r.two||r.mode.id==='sprint';let moon=null,at=0;
    return ()=>{
      const k=r.sim.peek(),s=k.ships[p];if(s.dead>0||s.down||s.dead===undefined)return;
      if(moon===k.moon&&k.t>=at&&k.t-at<.066)return;moon=k.moon;at=k.t;
      const m=k.moon,[,py,span]=m.pad,W=r.w,stars=r.two?[]:k.things.filter(q=>!q.out&&q.k==='star'),wind=t=>m.wind?m.wind*(.72+.42*Math.sin(t*.9)):0,padV=t=>(k.padX(t+.01)-k.padX(t-.01))/.02;
      // A plan: first to one side for a moment, then to the goal, then to the pad. "late": how long it waits before it brakes.
      function fly(side,hold,late,goal){
        let {x,y,vx,vy,fuel}=s,t=k.t,first=null;const left=stars.slice();
        for(let i=0;i<420;i++){
          const on=goal&&i*D<goal.until,dx=k.padX(t)-x,high=py-20-y,far=on?goal.x-x:dx,time=limit(Math.max(1,(on?goal.y:py-20)-y)/Math.max(35,vy),.3,6),want=limit(far/time*1.25,-120,120);
          const fall=Math.sqrt(Math.max(0,2*(118-m.g)*late*(high-3)))+18,a=i*D<hold?side:Math.abs(want-vx)<6?0:Math.sign(want-vx);
          const up=vy>fall||Math.abs(dx)>span-22&&high<70&&vy>-10||on&&goal.level&&y+vy*.3>goal.y||Math.abs(far/time)>105&&vy>0&&high<200;
          first=first||{a,up};const fire=up&&fuel>0,push=fuel>0?a:0;
          vx=limit(vx+D*(push*110+wind(t)-vx*.61),-143,143);vy=limit(vy+D*(m.g-(fire?118:0)),-110,185);x+=vx*D;y+=vy*D;t+=D;fuel=Math.max(0,fuel-D*((fire?18:0)+Math.abs(push)*4));
          if(x<24||x>W-24){vx*=-.24;x=limit(x,24,W-24)}if(y<TOP){y=TOP;vy=Math.max(vy,0)}
          for(let j=left.length;j--;)if(Math.hypot(left[j].x-x,left[j].y-y)<30)left.splice(j,1);
          if((m.rocks||[]).some(q=>Math.hypot(k.rockX(q,t)-x,q[1]-y)<q[2]+19))return {n:i-2000,first};
          const off=Math.abs(x-k.padX(t));
          if(y+20>=py&&off<=span+14)return {n:off>span-21||Math.abs(vx-padV(t))>30||vy>52?i-900-off*5-vy:fuel+50*(1-off/span)+(stars.length-left.length)*15-(hurry?i*D*30:0),first};
          if([-17,0,17].some(d=>y+(d?12:20)>=k.ground(x+d)-3&&!(off<=span-20&&k.ground(x+d)>=py-2)))return {n:i-1500-off,first};
        }
        return {n:-800,first};
      }
      const cross=Math.abs(k.padX(k.t+1)-s.x),goals=[null,...(cross>70?[1,.6,.35].map(q=>({x:k.padX(k.t+2),y:Math.max(100,s.y+6),until:cross/105*q,level:true})):[]),...stars.filter(q=>q.y>s.y-10).map(q=>({x:q.x,y:q.y,until:Math.max(.3,(q.y-s.y)/Math.max(40,s.vy+20))}))];
      let best=null;for(const goal of goals)for(const side of [-1,0,1])for(const hold of [.1,.35,.8])for(const late of [.55,.8]){const q=fly(side,hold,late,goal);if(!best||q.n>best.n)best=q}
      key('left',best.first.a<0);key('right',best.first.a>0);key('up',best.first.up);
    };
  }
  return {snake,dash,pig,stack,blitz,patrol,lander};
};
