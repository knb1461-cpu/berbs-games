// Moon Lander: eight moons with hills, wind, moving pads and rocks in the air. Then five moons against the clock, and a race for
// two to the same pad.
Mini.games.lander=(()=>{
  const {clamp,TAU,TEAM}=Mini,FEET=20,SIDE=34,DOWN=57,SHIPS=3,DRY='Out of fuel. Short bursts of thrust last longer.';
  // g: gravity. pad: x, y, half its width, how far it moves, seconds for one trip there and back. at: where the ship starts, speed.
  // land: the ground as x, y, x, y … wind: push to the side. rocks: x, y, size, way, seconds. cans, stars: x, y.
  const MOONS=[
    {name:'First steps',g:42,pad:[316,406,86],at:[280,9],land:[0,392,90,406,520,406,620,386],stars:[[316,250],[316,300],[316,350]]},
    {name:'To the right',g:47,pad:[411,406,72],at:[227,20],land:[0,360,120,390,200,406,560,406,620,370],stars:[[300,190],[370,240],[411,310]]},
    {name:'To the left',g:52,pad:[205,406,63],at:[432,-15],land:[0,380,90,406,330,406,450,352,540,372,620,320],stars:[[380,170],[300,220],[205,320]]},
    {name:'The valley',g:50,pad:[310,414,52],at:[90,14],land:[0,240,90,262,168,372,226,414,392,414,440,352,520,236,620,196],stars:[[200,190],[310,240],[310,340]],cans:[[440,190]]},
    {name:'Windy',g:48,wind:30,pad:[470,406,58],at:[110,0],land:[0,406,170,406,262,296,322,300,392,406,620,406],stars:[[180,220],[290,215],[470,300]],cans:[[90,300]]},
    {name:'The pad that moves',g:50,pad:[310,352,54,118,9],at:[310,0],land:[0,300,70,392,180,436,440,440,560,392,620,310],stars:[[190,240],[430,240],[310,290]]},
    {name:'Rocks in the air',g:50,pad:[132,406,52],at:[520,-10],land:[0,350,56,406,214,406,300,366,420,392,620,330],rocks:[[310,170,24,110,7],[250,262,21,-130,6],[440,276,26,60,5]],stars:[[400,215],[220,205],[132,320]],cans:[[540,230]]},
    {name:'The peak',g:54,wind:-26,pad:[384,236,42],at:[90,18],land:[0,416,120,424,240,392,320,262,340,236,428,236,452,268,520,380,620,410],rocks:[[236,150,20,60,5]],stars:[[180,120],[384,130],[300,190]],cans:[[130,260]]}
  ];
  const SPRINT=[0,1,3,4,5],FULL=MOONS.reduce((n,m)=>n+250+15*m.stars.length,0)+50*SHIPS;
  const LOOKS=[['#10072b','#411378','#635993','#b8aadc'],['#0a1438','#1f3f86','#4d6a9e','#a9c8ee'],['#2a0a2e','#7a1f62','#8d4a7d','#eba6d4'],['#0b2430','#17595f','#3d7a72','#9fe0c8'],['#241208','#7a3f17','#a06a3c','#f0c68c'],['#14143c','#3c3c94','#6a68a8','#c3c2f5'],['#1c0a1e','#4c1f56','#6d5078','#cba6d8'],['#071c2e','#0f4a6b','#547f97','#b9e3f2']];

  function create(g){
    const W=g.w,H=g.h,two=g.two,sprint=g.mode.id==='sprint',tour=sprint?SPRINT:MOONS.map((_,i)=>i);
    let trip=0,moon,t=0,ships,left=SHIPS,rest=0,after=null,things;const fingers=new Map();
    const duel=two?Mini.match(g,begin):null;
    const slot=p=>two?W*(p?.72:.28):moon.at[0],padX=(q=t)=>moon.pad[0]+(moon.pad[3]?moon.pad[3]*Math.sin(q*TAU/moon.pad[4]):0),padV=()=>(padX(t+.01)-padX(t-.01))/.02,rockX=(r,q=t)=>r[0]+(r[3]||0)*Math.sin(q*TAU/(r[4]||1));
    const wind=()=>moon.wind?moon.wind*(.72+.42*Math.sin(t*.9)):0;
    function ground(x){const l=moon.land;for(let i=2;i<l.length;i+=2)if(x<=l[i]){const k=(x-l[i-2])/(l[i]-l[i-2]);return l[i-1]+(l[i+1]-l[i-1])*k}return l.at(-1)}
    const info=()=>{if(!two)g.extra('Moon',(trip+1)+' / '+tour.length)};

    // For two players every round has a moon of its own.
    function invent(){
      const x=120+g.int(W-240),span=46+g.int(16),moving=g.random()<.35,l=[0,330+g.int(80)];
      for(let i=1;i<8;i++){const X=i*W/8;if(Math.abs(X-x)>span+34)l.push(X,330+g.int(90))}l.push(W,330+g.int(80));
      const pts=[];for(let i=0;i<l.length;i+=2)pts.push([l[i],l[i+1]]);if(!moving)pts.push([x-span-12,406],[x+span+12,406]);pts.sort((a,b)=>a[0]-b[0]);
      const way=()=>g.pick([-1,1]),pad=moving?[clamp(x,190,W-190),318,span,way()*(60+g.int(70)),6+g.int(4)]:[x,406,span];if(moving)for(const p of pts)p[1]=Math.max(p[1],372);
      return {g:46+g.int(8),pad,at:[0,0],land:pts.flat(),wind:g.random()<.35?g.pick([-26,26]):0,rocks:g.random()<.4?[[W/2,150+g.int(110),22,way()*(90+g.int(60)),5+g.int(3)]]:[],stars:[],cans:[]};
    }
    function launch(s){Object.assign(s,{x:slot(s.p),y:two?74:88,vx:two?0:moon.at[1],vy:2,fuel:100,fire:false,push:0,dead:0,down:false,smoke:0})}
    function begin(){
      moon=two?invent():MOONS[tour[trip]];t=0;things=[...(moon.stars||[]).map(([x,y])=>({k:'star',x,y})),...(moon.cans||[]).map(([x,y])=>({k:'can',x,y}))];
      ships=(two?[0,1]:[0]).map(p=>({p}));ships.forEach(launch);info();
    }
    function crash(s,text){
      s.dead=two?1.5:1.25;s.fire=false;g.fx.burst(s.x,s.y,{n:34,color:['#ffe451','#ff7a3d','#fff','#65e3fb'],speed:260,size:7,life:.9,gravity:120});g.fx.ring(s.x,s.y,70,'#ff9a3d',6);g.fx.shake(12);g.fx.flash('#ffb27a',.35);g.sound.noise(620,.6,.15);
      if(two){g.fx.word(clamp(s.x,120,W-120),s.y-40,text,TEAM[s.p],17);return}
      if(!sprint)left--;s.why=text;rest=1.3;after=()=>{if(left<=0){g.over({text});return}begin()};
    }
    function land(s){
      s.down=true;s.fire=false;s.y=moon.pad[1]-FEET;s.vx=padV();s.vy=0;g.fx.burst(s.x,s.y+FEET,{n:16,color:['#d9ceff','#fff'],speed:120,up:20,size:5});g.sound.tone([587,740,880,1174],.08);
      if(two){duel.point(s.p,'A clean landing.');return}
      if(!sprint){
        const off=Math.abs(s.x-padX())/moon.pad[2],n=100+Math.floor(s.fuel)+Math.round(50*(1-off));g.points(n,s.x,s.y-52,'#9effc6');if(off<.14)g.fx.word(s.x,s.y-86,'Bullseye!','#ffe451',26);
      }
      rest=1.4;after=()=>{
        if(trip<tour.length-1){trip++;begin();return}
        if(sprint){g.over({won:true,title:'Five landings!'});return}
        g.points(50*left);g.over({won:true,text:left===SHIPS?'Eight moons, and not one scratch.':'You landed on all eight moons!'});
      };
    }
    function flyOne(s,dt){
      if(s.dead>0){if((s.dead-=dt)<=0&&two)launch(s);return}
      if(s.down){s.x+=padV()*dt;return}
      const side=s.fuel>0?g.axis(s.p):0;s.push=side;s.fire=(g.held('up',s.p)||g.held('act',s.p))&&s.fuel>0;
      s.vx=clamp(s.vx+dt*(side*110+wind()-s.vx*.61),-143,143);s.vy=clamp(s.vy+dt*(moon.g-(s.fire?118:0)),-110,185);
      s.x+=dt*s.vx;s.y+=dt*s.vy;s.fuel=Math.max(0,s.fuel-dt*((s.fire?18:0)+Math.abs(side)*4));
      if(s.x<24||s.x>W-24){s.vx*=-.24;s.x=clamp(s.x,24,W-24)}if(s.y<(two?46:64)){s.y=two?46:64;s.vy=Math.max(s.vy,0)}
      if((s.smoke-=dt)<=0&&s.fire){s.smoke=.045;g.sound.noise(260,.07,.022,160);const low=Math.min(ground(s.x),Math.abs(s.x-padX())<moon.pad[2]?moon.pad[1]:999);if(low-s.y<120)g.fx.burst(s.x,low-3,{n:2,color:['#ffffff','#cbbcf2'],speed:130,size:4,life:.35,up:12})}
      for(const q of things)if(!q.out&&Math.hypot(q.x-s.x,q.y-s.y)<34){
        q.out=true;if(q.k==='star'){if(!sprint&&!two)g.points(15,q.x,q.y-16,'#ffe451');g.fx.burst(q.x,q.y,{n:9,color:['#ffe451','#fff6b0'],star:true,size:6});g.sound.tone([880,1318],.05)}else{s.fuel=Math.min(100,s.fuel+35);g.fx.word(q.x,q.y-14,'+35 fuel','#ff9a3d',18);g.sound.tone([440,554,659],.06)}
      }
      for(const r of moon.rocks||[])if(Math.hypot(rockX(r)-s.x,r[1]-s.y)<r[2]+15)return crash(s,'That rock did not move out of the way.');
      // The pad first, then the ground around it.
      const px=padX(),[,py,span]=moon.pad,above=s.y+FEET-dt*s.vy<=py+3;
      if(s.y+FEET>=py&&above&&Math.abs(s.x-px)<=span+14){
        if(Math.abs(s.x-px)>span-19)return crash(s,'Missed the pad. Aim for the green strip.');
        if(Math.abs(s.vx-padV())>SIDE)return crash(s,'Too fast sideways. Brake with the opposite arrow.');
        if(s.vy>DOWN)return crash(s,s.fuel<=0?DRY:'Hard landing! Use thrust to slow your descent.');
        return land(s);
      }
      for(const d of [-17,0,17])if(s.y+(d?12:FEET)>=ground(s.x+d)){if(Math.abs(s.x-px)<=span-19&&!moon.pad[3]&&ground(s.x+d)>=py-2)continue;return crash(s,s.fuel<=0?DRY:'You touched the ground. Aim for the green strip.')}
    }
    begin();

    // ---- the picture
    function back(P,look,no){
      const [a,b]=look;P.sky(W,H,a,b);for(let j=0;j<130;j++){const x=(j*91+j*j*13+no*37)%W,y=(j*47+j*j*21)%H;if(j%17===0)P.star(x,y,4,'#f2dcff');else P.box(x,y,2,2,j%3?'#ffffff88':'#ffffff44')}
      const x=W*(.2+.6*((no*.37+.65)%1)),y=128+(no*41)%50;P.disc(x,y,49,'#ffffff22');P.disc(x-9,y-7,45,['#ffa0d4','#ffd36b','#8ff0d0','#ffb08a','#9ec7ff','#ff9cc0','#ffe08a','#c9a6ff'][no%8]);for(const [dx,dy,r] of [[-24,-27,9],[3,0,15],[-20,17,8]])P.disc(x+dx,y+dy,r,'#0000001c');
      for(let i=-1;i<W/88+1;i++)P.poly(Mini.blend(b,look[2],.35),i*93-30,H,i*93+59,292+((i*83+no*31)%88+88)%88,i*93+127,H);for(let i=-1;i<W/88+1;i++)P.poly(Mini.blend(a,look[2],.42),i*91-30,H,i*91+58,330+(((i+1)*73+no*19)%70+70)%70,i*91+119,H);
    }
    function soil(P,look){
      const l=moon.land,c=P.c;c.beginPath();c.moveTo(-5,H+5);c.lineTo(-5,l[1]);for(let i=0;i<l.length;i+=2)c.lineTo(l[i],l[i+1]);c.lineTo(W+5,l.at(-1));c.lineTo(W+5,H+5);c.closePath();c.fillStyle=look[2];c.fill();c.save();c.clip();
      for(let j=0;j<46;j++){const x=j*j*61%W,y=ground(x)+16+(j*29%74);P.oval(x,y,11,3.4,'#00000030');P.oval(x,y+2.4,9,2,'#ffffff20')}P.box(0,H-26,W,26,'#00000022');c.restore();
      const top=[];for(let i=0;i<l.length;i+=2)top.push(l[i],l[i+1]);P.line(look[3],6,...top);
    }
    function pad(P){
      const x=padX(),[,y,span]=moon.pad,on=Math.floor(g.time*3)%2;
      if(moon.pad[3]){P.round(x-span,y,span*2,15,6,'#170b30');P.round(x-span+2,y+2,span*2-4,10,5,'#6d6399');for(const d of [-1,1]){const f=9+3*Math.sin(g.time*30+d);P.poly('#5df7ee',x+d*span*.6-6,y+14,x+d*span*.6,y+15+f,x+d*span*.6+6,y+14)}}else P.box(x-span,y,span*2,12,'#110e2b');
      P.box(x-span,y,span*2,5.5,'#6effb8');for(let i=0;i<5;i++)P.box(x-span+8+i*(span*2-26)/4,y+1.4,10,2.4,'#fff');
      for(const d of [-1,1]){const e=x+d*span;P.box(e-1.5,y-27,3,27,'#96ffe1');P.disc(e,y-29,on?6:4.6,on?'#fff294':'#caa84a');for(let i=0;i<3;i++)P.box(e-1,y-52-i*24,2,10,'#a4ffbf66')}
    }
    function craft(P,s){
      if(s.dead>0)return;const c=P.c,color=two?TEAM[s.p]:'#f6f2e4';
      P.at(s.x,s.y,s.vx*.0019,()=>{
        if(s.fire){const f=37+Math.sin(g.time*54)*7;P.poly('#ff6c25',-9,11,0,f+8,9,11);P.poly('#fff4a1',-5,11,0,f,5,11)}
        if(s.push){const d=-s.push;P.poly('#8ff3ff',d*19,-3,d*(33+Math.sin(g.time*60)*4),1,d*19,5)}
        for(const m of [-1,1]){P.poly('#ffba43',m*9,3,m*19,5,m*24,17,m*18,17);P.box(m*21-6,16,12,4,'#e6e7fe')}P.box(-13,8,26,7,'#665689');
        P.poly('#170b30',-23,9,-19,-15,-10,-23,10,-23,19,-15,23,9,14,13,-14,13);P.poly(color,-20,7,-17,-13,-9,-20,9,-20,17,-13,20,7,13,10,-13,10);
        P.round(-13,-15,26,16,5,'#201646');P.round(-11,-13,22,12,4,'#65e3fb');P.person(s.p?'pig':'duck',0,-6,15);P.poly('#ffffff66',-9,-12,-3,-12,-8,-3,-10,-3);P.box(-19,3,38,4,'#ffa92b');
      });
      if(two&&s.y>66)P.text(s.p+1,s.x,s.y-29,{size:15,color:TEAM[s.p],edge:'#12051f'});
    }
    return {
      input(a,p){if(two&&(a==='act'||a==='up')){const s=ships[p];if(s&&s.dead>0&&s.dead<.8)s.dead=.01}},
      // A finger or the mouse button on the board is the engine.
      pointer(what,x,y,id){const p=two&&x>W/2?1:0;if(what==='down'){fingers.set(id,p);g.hold('up',p,'engine'+id)}if(what==='up'&&fingers.has(id)){g.free(fingers.get(id),'engine'+id);fingers.delete(id)}},
      tick(dt){
        t+=dt;
        if(duel&&duel.tick(dt)){for(const s of ships)if(s.down)s.x+=padV()*dt;return}
        if(rest>0){rest-=dt;for(const s of ships)if(s.down)s.x+=padV()*dt;if(rest<=0){rest=0;const go=after;after=null;go()}return}
        for(const s of ships)flyOne(s,dt);
        if(two){
          if(t>50&&!duel.resting()){duel.point(-1,'Nobody landed in time.');return}
          // The two bump into each other, harder than either would like.
          const [a,b]=ships,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
          if(!(a.dead>0)&&!(b.dead>0)&&!a.down&&!b.down&&d<40){const v=(b.vx-a.vx)*dx/d+(b.vy-a.vy)*dy/d;a.x-=dx/d*(40-d)/2;b.x+=dx/d*(40-d)/2;a.y-=dy/d*(40-d)/2;b.y+=dy/d*(40-d)/2;if(v<0){const k=v*1.1+(-24);a.vx+=dx/d*k;a.vy+=dy/d*k;b.vx-=dx/d*k;b.vy-=dy/d*k;g.sound.noise(900,.1,.08);g.fx.burst((a.x+b.x)/2,(a.y+b.y)/2,{n:8,color:'#ffe451'});g.fx.shake(4)}}
        }
      },
      draw(P){
        const no=two?(duel.won[0]+duel.won[1])%8:tour[trip],look=LOOKS[no];
        P.layer('sky'+no,0,0,W,H,Q=>back(Q,look,no));
        if(moon.wind){const v=wind(),n=16;for(let i=0;i<n;i++){const x=((i*173+t*v*7)%(W+80)+W+80)%(W+80)-40,y=70+(i*67)%270;P.box(x,y,16+Math.abs(v)*.7,1.6,'#ffffff40')}}
        soil(P,look);pad(P);
        for(const r of moon.rocks||[])P.at(rockX(r),r[1],t*.4,()=>{P.poly('#1d1440',-28,3,-20,-22,6,-27,28,-7,24,17,0,28,-21,22);P.poly('#9d8cd2',-25,2,-17,-19,5,-24,25,-6,20,15,0,24,-18,19);P.poly('#ffffff4d',-25,2,-17,-19,5,-24,14,-14,-6,-15);P.disc(-7,5,7,'#32134877');P.disc(9,-6,5,'#32134877')},r[2]/26);
        for(const q of things){if(q.out)continue;const y=q.y+Math.sin(g.time*4+q.x)*3;if(q.k==='star'){P.star(q.x,y,14,'#7a4a00');P.star(q.x,y,11.5,'#ffc62f');P.star(q.x,y,6,'#fffbb0')}else{P.round(q.x-11,y-13,22,27,4,'#170b30');P.round(q.x-9,y-11,18,23,3,'#ff7a3d');P.box(q.x-9,y-3,18,6,'#ffe451');P.box(q.x-3,y-17,9,5,'#c8bfe8')}}
        ships.forEach(s=>craft(P,s));
        P.box(0,0,W,two?32:43,'#0f0628d9');
        if(two)for(const s of ships){const x=s.p?W/2+18:18,w=W/2-160;P.text('Player '+(s.p+1),x,22,{size:16,color:TEAM[s.p],align:'left'});P.round(x+82,11,w,11,5,'#ffffff22');P.round(x+82,11,Math.max(4,w*(s.fuel||0)/100),11,5,s.fuel<=22?'#ff8d91':'#fff2ac')}
        else{
          const s=ships[0],ok='#7bffbd',bad='#ff8c9b',o={size:18,align:'left'},v=Math.abs(s.vx-(moon.pad[3]?padV():0));
          P.text('Fuel '+Math.ceil(s.fuel)+'%',16,28,{...o,color:s.fuel<=22?bad:'#fff2ac'});P.text('Side '+Math.ceil(v)+' / '+SIDE,W*.24,28,{...o,color:v<=SIDE?ok:bad});P.text('Down '+Math.max(0,Math.ceil(s.vy))+' / '+DOWN,W*.47,28,{...o,color:s.vy<=DOWN?ok:bad});
          if(!sprint)for(let i=0;i<left;i++)P.at(W-22-i*27,23,0,()=>{P.poly('#f6f2e4',-9,5,-7,-6,0,-11,7,-6,9,5);P.box(-10,5,20,3,'#ffa92b')});
          if(t<2.1&&!rest){P.c.globalAlpha=Math.min(1,(2.1-t)*2);P.text(moon.name,W/2,H*.36,{size:26,color:'#fff9bd',pixel:true,edge:'#12051f'});P.c.globalAlpha=1}
        }
        if(duel)duel.draw(P);
      },
      peek:()=>({ships,moon,trip,t,padX,padV,ground,rockX,left,things,jump(n){trip=n;begin()}})
    };
  }
  return {
    w:620,h:478,create,MOONS,FULL,pad:[['left','←','steer left'],['up','Thrust','thrust upward'],['right','→','steer right']],
    text:'Land softly on the green pad. Keep both speed readings green at touchdown.',
    tips:'[←] [→] steer, [↑] or [Space] is the engine. You have three ships for eight moons. Fuel that is left counts, and so does the middle of the pad.',touch:'Steer with the buttons. Thrust, or a finger on the board, is the engine. You have three ships for eight moons. Fuel that is left counts.',
    modes:[
      {id:'moons',name:'Eight moons'},
      {id:'sprint',name:'Speed run',kind:'time',text:'Five moons, as fast as you can. A crash only costs time.',medals:[90000,60000,45000]},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:760,h:478,text:'One pad for two ships. The first clean landing wins the round.',tips:'Player 1: [A] [D] steer, [W] is the engine. Player 2: [←] [→] and [↑]. You may bump each other. First to three.',touch:'Your buttons steer. A finger on your half of the board is the engine. You may bump each other. First to three.'}
    ]
  };
})();
