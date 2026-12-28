// Table tennis: what one player sees. The camera stands behind that player, so with two players each of them gets a view of
// their own. Hall, table and net are painted once and kept as pictures; only ball, paddles and players are drawn every frame.
// Uses engine.js for the sizes and src/js/core.js for the site's own characters.
const TennisView=(()=>{
  const {HALF,SIDE,NET,POST,FLOOR}=Tennis;
  const clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v,mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;

  // Paddles and tables to pick from. The first ones are there from the start, the others are prizes (game.js).
  const PADDLES={
    red:{label:'Classic red',rubber:'#e8274b',shade:'#9c1033',grip:'#d9a066'},
    duck:{label:'Berb yellow',rubber:'#ffd53a',shade:'#d98a12',grip:'#58c04a',mark:'leaf'},
    love:{label:'Heartbreaker',rubber:'#ff6fb8',shade:'#c22a80',grip:'#8c4be0',mark:'heart'},
    pig:{label:'Mud bath',rubber:'#f59ab5',shade:'#a8596f',grip:'#7a4a2c',mark:'snout'},
    star:{label:'All-seeing',rubber:'#fdfbe6',shade:'#c9b85a',grip:'#3c3560',mark:'eye'},
    rage:{label:'Too hot',rubber:'#ff5a1f',shade:'#9e1a08',grip:'#2b1a1a',mark:'fire'},
    shush:{label:'Quiet gold',rubber:'#ffc930',shade:'#a86c00',grip:'#fff3c4',mark:'shine'}
  };
  const TABLES={
    blue:{label:'Tournament blue',a:'#2f74f5',b:'#1a3fb4',floor:'#4a1a72'},
    green:{label:'School gym',a:'#25946a',b:'#0f5a48',floor:'#7d4a22'},
    grape:{label:'Grape',a:'#8a3df0',b:'#4b1ba0',floor:'#173a4a'}
  };

  // ---- small drawings
  const round=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  const disc=(c,x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const oval=(c,x,y,a,b,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
  function burstStar(c,x,y,r,points,fill,turn=0,inner=.46){
    c.beginPath();
    for(let i=0;i<points*2;i++){const a=turn+i*Math.PI/points-Math.PI/2,q=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function heartShape(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.moveTo(x,y+r*.85);c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.8,y-r*1.1,x,y-r*.35);c.bezierCurveTo(x+r*.8,y-r*1.1,x+r*1.5,y-r*.1,x,y+r*.85);c.fill()}
  // One of the many ducks (and the odd pig) in the stands.
  function fan(c,x,y,r,kind,sleepy){
    const skin=kind===1?'#ff9fc0':kind===2?'#fff1b0':'#ffd43b',ink='#1d0b33';
    oval(c,x,y+r*1.05,r*1.12,r*.95,kind===1?'#e87aa2':kind===2?'#ecd27c':'#f0b125');disc(c,x,y,r,skin);
    if(kind===1){oval(c,x-r*.62,y-r*.8,r*.3,r*.38,skin);oval(c,x+r*.62,y-r*.8,r*.3,r*.38,skin);oval(c,x,y+r*.28,r*.42,r*.3,'#ff7ba8');disc(c,x-r*.15,y+r*.28,r*.08,ink);disc(c,x+r*.15,y+r*.28,r*.08,ink)}
    else{oval(c,x-r*.42,y-r*1.12,r*.5,r*.22,'#6fd64a');oval(c,x+r*.42,y-r*1.12,r*.5,r*.22,'#58bd3b');oval(c,x,y+r*.32,r*.4,r*.24,'#ff9427')}
    if(sleepy){c.fillStyle=ink;c.fillRect(x-r*.55,y-r*.16,r*.36,r*.1);c.fillRect(x+r*.2,y-r*.16,r*.36,r*.1)}
    else{disc(c,x-r*.36,y-r*.14,r*.15,ink);disc(c,x+r*.36,y-r*.14,r*.15,ink)}
  }
  // A paddle seen from behind its player. r: radius of the blade, lean: turn on the screen, open: 1 flat, less when it is turned away.
  function paddle(c,x,y,r,lean,open,look,glove){
    c.save();c.translate(x,y);c.rotate(lean);c.lineJoin='round';
    c.fillStyle='#120522';round(c,-r*.25,r*.66,r*.5,r*1.24,r*.16);c.fill();
    c.fillStyle=look.grip;round(c,-r*.18,r*.7,r*.36,r*1.12,r*.12);c.fill();c.fillStyle='#ffffff40';c.fillRect(-r*.12,r*.8,r*.08,r*.95);
    c.save();c.scale(open,1);
    const blade=q=>{c.beginPath();c.arc(0,0,q,Math.PI*.7,Math.PI*2.3);c.quadraticCurveTo(q*.34,r*1.06,q*.2,r*1.16);c.lineTo(-q*.2,r*1.16);c.quadraticCurveTo(-q*.34,r*1.06,Math.cos(Math.PI*.7)*q,Math.sin(Math.PI*.7)*q);c.closePath()};
    blade(r*1.1);c.fillStyle='#120522';c.fill();blade(r*1.03);c.fillStyle='#e9bd82';c.fill();
    c.beginPath();c.arc(0,0,r*.98,0,TAU);c.save();c.clip();
    const g=c.createLinearGradient(-r,-r,r*.7,r);g.addColorStop(0,look.rubber);g.addColorStop(1,look.shade);c.fillStyle=g;c.fillRect(-r,-r,r*2,r*1.72);
    c.fillStyle='#e9bd82';c.fillRect(-r,r*.72,r*2,r*.4);c.fillStyle='#120522';c.fillRect(-r,r*.7,r*2,r*.05);
    if(look.mark==='heart')heartShape(c,0,-r*.08,r*.42,'#fff');
    if(look.mark==='leaf'){oval(c,-r*.26,-r*.2,r*.34,r*.17,'#58bd3b');oval(c,r*.26,-r*.2,r*.34,r*.17,'#6fd64a');oval(c,0,r*.18,r*.3,r*.18,'#ff9427')}
    if(look.mark==='snout'){oval(c,0,0,r*.46,r*.33,'#ffc4d5');oval(c,-r*.17,0,r*.08,r*.13,'#7b2a46');oval(c,r*.17,0,r*.08,r*.13,'#7b2a46')}
    if(look.mark==='eye'){oval(c,0,-r*.05,r*.55,r*.32,'#fff');disc(c,0,-r*.05,r*.25,'#46604b');disc(c,0,-r*.05,r*.13,'#0c0714');disc(c,-r*.07,-r*.14,r*.06,'#fff')}
    if(look.mark==='fire'){for(const [s,f] of [[1,'#ffd23a'],[.55,'#fff6c2']]){c.fillStyle=f;c.beginPath();c.moveTo(0,-r*.7*s);c.quadraticCurveTo(r*.6*s,0,r*.3*s,r*.45);c.quadraticCurveTo(0,r*.68,-r*.3*s,r*.45);c.quadraticCurveTo(-r*.62*s,0,0,-r*.7*s);c.fill()}}
    if(look.mark==='shine')burstStar(c,0,-r*.05,r*.52,5,'#fff7cf');
    c.fillStyle='#ffffff30';c.beginPath();c.ellipse(-r*.38,-r*.46,r*.42,r*.2,-.7,0,TAU);c.fill();c.restore();c.restore();
    if(glove){
      c.fillStyle='#120522';round(c,-r*.52,r*.98,r*1.04,r*.86,r*.34);c.fill();c.fillStyle=glove;round(c,-r*.44,r*1.05,r*.88,r*.72,r*.28);c.fill();
      c.strokeStyle='#12052266';c.lineWidth=Math.max(1,r*.07);for(const f of [1.26,1.46]){c.beginPath();c.moveTo(-r*.32,r*f);c.lineTo(r*.3,r*f);c.stroke()}
    }
    c.restore();
  }
  // A pig of our own, in the same thick lines as Berb. 100 by 100.
  function drawPig(c){
    c.lineWidth=4;c.strokeStyle='#2b0b22';c.lineJoin='round';
    const shape=(f,d)=>{const p=new Path2D(d);c.fillStyle=f;c.fill(p);c.stroke(p)};
    shape('#f07ba6','M22 30Q12 8 20 6Q36 8 42 22ZM78 30Q88 8 80 6Q64 8 58 22Z');
    shape('#ff9fc0','M50 14C80 14 92 36 92 60C92 86 74 96 50 96C26 96 8 86 8 60C8 36 20 14 50 14Z');
    c.fillStyle='#ffc3d6';c.beginPath();c.ellipse(50,78,26,14,0,0,TAU);c.fill();
    shape('#5df7ee','M11 34Q50 20 89 34L91 45Q50 31 9 45Z');
    shape('#ff7ba8','M50 47C64 47 70 54 70 61C70 69 62 74 50 74C38 74 30 69 30 61C30 54 36 47 50 47Z');
    c.fillStyle='#2b0b22';for(const x of [43,57]){c.beginPath();c.ellipse(x,61,3.4,5,0,0,TAU);c.fill()}
    for(const x of [30,70]){c.beginPath();c.ellipse(x,47,3.6,5,0,0,TAU);c.fill()}
    c.lineWidth=3.4;c.beginPath();c.moveTo(22,38);c.lineTo(36,42);c.moveTo(78,38);c.lineTo(64,42);c.stroke();
  }

  // ---- the players, ready to draw
  const pictures={};
  // Loads a character once. Gives back {image, x, y, w, h, glow} or nothing while it is still on its way.
  function person(id){
    if(pictures[id])return pictures[id].ready?pictures[id]:null;
    const p=pictures[id]={ready:false,glow:id==='star',tall:{duck:.62,love:.74,rage:.76,pig:.66,star:.98,shush:.6}[id]||.62};
    const done=(image,x,y,w,h)=>Object.assign(p,{ready:true,image,x,y,w,h});
    if(id==='pig'){const cv=document.createElement('canvas');cv.width=cv.height=300;const c=cv.getContext('2d');c.scale(3,3);drawPig(c);done(cv,0,0,300,300);return p}
    const image=new Image();
    image.onload=()=>{const w=image.naturalWidth||228,h=image.naturalHeight||228;id==='love'?done(image,0,0,w/2,h):id==='rage'?done(image,w/2,0,w/2,h):done(image,0,0,w,h)};
    if(id==='duck'){const svg=duckNode();svg.setAttribute('xmlns',ns);svg.setAttribute('width','304');svg.setAttribute('height','304');image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))}
    else{const src=artURL[id==='star'?'eye-star':id==='shush'?'shush':'stickers'];if(!src){delete pictures[id];return null}image.src=src}
    return null;
  }

  // ---- the camera: from meters to pixels and back
  function camera(W,H){
    const t=clamp((W/H-.62)/.95,0,1),cy=mix(2.3,1.46,t),cw=mix(-3.62,-3.5,t),tilt=mix(.56,.3,t),sin=Math.sin(tilt),cos=Math.cos(tilt);
    const deep=(y,w)=>(w-cw)*cos-(y-cy)*sin,rise=(y,w)=>(y-cy)*cos+(w-cw)*sin;
    const near=deep(0,-HALF),low=rise(0,-HALF)/near,far=rise(0,HALF)/deep(0,HALF);
    const F=Math.min(W*mix(.87,.7,t)*near/(2*SIDE),H*mix(.56,.6,t)/(far-low)),mid=H*mix(.77,.855,t)+F*low;
    return {
      W,H,F,
      at(u,y,w){const d=Math.max(.2,deep(y,w));return [W/2+F*u/d,mid-F*rise(y,w)/d,F/d]},
      // Which spot, at that height above the table, is under a point on the screen?
      under(sx,sy,y){const k=Math.min((mid-sy)/F,Math.tan(tilt)-.02),dw=-(y-cy)*(cos+k*sin)/(sin-k*cos);return {u:(sx-W/2)*(dw*cos-(y-cy)*sin)/F,w:cw+dw}}
    };
  }

  // ---- pictures that stay the same
  const sheet=(W,H,k)=>{const cv=document.createElement('canvas');cv.width=Math.round(W*k);cv.height=Math.round(H*k);const c=cv.getContext('2d');c.scale(k,k);return [cv,c]};
  function shape(c,cam,points,fill){c.beginPath();for(const p of points){const [x,y]=cam.at(...p);c.lineTo(x,y)}c.closePath();c.fillStyle=fill;c.fill()}
  function paintHall(cam,k,look){
    const {W,H}=cam,[back,b]=sheet(W,H,k),[crowd,q]=sheet(W,H,k),[front,f]=sheet(W,H,k);
    // Behind the crowd: dark, with a warm glow in the middle.
    let g=b.createLinearGradient(0,0,0,H*.6);g.addColorStop(0,'#0c0420');g.addColorStop(1,'#3a1266');b.fillStyle=g;b.fillRect(0,0,W,H);
    // The stands, from the back row to the front.
    let n=7;const next=()=>(n=(n*73+41)%997)/997;
    for(let row=8;row>=0;row--){
      const w=5.4+row*.62,y=-.12+row*.34,[,sy,s]=cam.at(0,y,w),r=s*.15;
      q.fillStyle=row%2?'#22093f':'#2a0d4c';q.fillRect(0,sy+r*.9,W,s*.4);
      const wide=W/s/2+.6;
      for(let u=-wide+(row%2)*.2;u<wide;u+=.42){
        const v=next();if(v<.09)continue;
        const x=cam.at(u+(next()-.5)*.1,y,w)[0];
        fan(q,x,sy-r*(.1+next()*.3),r*(.9+next()*.2),v>.9?1:v>.82?2:0,v>.7&&v<.74);
        if(row===2&&v>.6&&v<.64){const say=['GO!','QUACK','SPIN!','WOW'][Math.floor(next()*4)];q.fillStyle='#fff6d8';round(q,x-r*2,sy-r*3.4,r*4,r*1.7,r*.2);q.fill();q.fillStyle='#4a1a72';q.font=r*1.2+'px "Berb Pixel",monospace';q.textAlign='center';q.fillText(say,x,sy-r*2.1);q.fillStyle='#d9a066';q.fillRect(x-r*.08,sy-r*1.7,r*.16,r)}
      }
      q.save();q.globalCompositeOperation='source-atop';q.fillStyle='rgba(14,4,38,'+(.13+row*.028)+')';q.fillRect(0,0,W,H);q.restore();
    }
    // Floor and boards around the court.
    const wall=4.55,[,top]=cam.at(0,FLOOR,wall);
    g=f.createLinearGradient(0,top,0,H);g.addColorStop(0,'#1c0a34');g.addColorStop(1,'#31124f');f.fillStyle=g;f.fillRect(0,top,W,H-top);
    shape(f,cam,[[-3.1,FLOOR,-2.9],[-3.1,FLOOR,4.1],[3.1,FLOOR,4.1],[3.1,FLOOR,-2.9]],look.floor);
    f.strokeStyle='#ffffff30';f.lineWidth=1;for(let u=-3.1;u<=3.11;u+=.31){f.beginPath();f.moveTo(...cam.at(u,FLOOR,-2.9));f.lineTo(...cam.at(u,FLOOR,4.1));f.globalAlpha=.25;f.stroke()}f.globalAlpha=1;
    f.lineWidth=Math.max(1.5,W/500);f.strokeStyle='#ffffff8c';f.beginPath();for(const p of [[-3,-2.8],[-3,4],[3,4],[3,-2.8]])f.lineTo(...cam.at(p[0],FLOOR,p[1]));f.closePath();f.stroke();
    const [cx,cyy,cs]=cam.at(0,FLOOR,.4);g=f.createRadialGradient(cx,cyy,0,cx,cyy,cs*2.6);g.addColorStop(0,'#ffffff38');g.addColorStop(1,'#ffffff00');f.save();f.translate(0,cyy*.45);f.scale(1,.55);f.fillStyle=g;f.fillRect(0,0,W,H*1.6);f.restore();
    const [,by0,bs]=cam.at(0,FLOOR+.44,wall),h=bs*.44,step=bs*1.32;
    for(let i=-6;i<=6;i++){
      const x=W/2+i*step-step/2,odd=((i%2)+2)%2;
      f.fillStyle='#0b0320';f.fillRect(x,by0-2,step,h+4);f.fillStyle=odd?'#5a23a6':'#ffce39';f.fillRect(x+1,by0,step-2,h);f.fillStyle='#ffffff26';f.fillRect(x+1,by0,step-2,h*.12);
      f.fillStyle=odd?'#fff':'#38105f';f.textAlign='center';f.textBaseline='middle';f.font=h*.44+'px "Berb Pixel",monospace';f.fillText(odd?'TABLE TENNIS':"BERB'S GAMES",x+step/2,by0+h*.55,step*.88);
    }
    // Two cones of light from above.
    for(const [c,strong] of [[q,.13],[f,.07]]){c.save();if(c===q)c.globalCompositeOperation='source-atop';for(const s of [-1,1]){const x=W/2+s*W*.36;g=c.createLinearGradient(x,0,W/2,H*.8);g.addColorStop(0,'rgba(255,244,200,'+strong*1.6+')');g.addColorStop(1,'rgba(255,244,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-W*.03,0);c.lineTo(x+W*.03,0);c.lineTo(W/2-s*W*.02+W*.3,H);c.lineTo(W/2-s*W*.02-W*.3,H);c.fill()}c.restore()}
    const [all,a]=sheet(W,H,k);a.drawImage(back,0,0,W,H);a.drawImage(crowd,0,0,W,H);a.drawImage(front,0,0,W,H);
    return {back,crowd,front,all};
  }
  function paintTable(cam,k,look){
    const {W,H}=cam,[cv,c]=sheet(W,H,k),line=(a,b,wide)=>{const s=cam.at(0,0,a[1])[2];shape(c,cam,Math.abs(a[0]-b[0])<1e-6?[[a[0]-wide/2,0,a[1]],[a[0]+wide/2,0,a[1]],[b[0]+wide/2,0,b[1]],[b[0]-wide/2,0,b[1]]]:[[a[0],0,a[1]-wide/2],[a[0],0,a[1]+wide/2],[b[0],0,b[1]+wide/2],[b[0],0,b[1]-wide/2]],'#fff');return s};
    // its shadow, the legs, then the top
    const [sx,sy,s]=cam.at(0,FLOOR,-.1);c.save();c.filter='blur('+Math.round(s*.05)+'px)';shape(c,cam,[[-SIDE-.1,FLOOR,-HALF],[-SIDE-.1,FLOOR,HALF],[SIDE+.1,FLOOR,HALF],[SIDE+.1,FLOOR,-HALF]],'#0a021c8c');c.restore();
    for(const w of [.95,-.95])for(const u of [-.6,.6]){const [x0,y0,s0]=cam.at(u,-.03,w),[x1,y1]=cam.at(u,FLOOR,w);c.strokeStyle='#0d0424';c.lineWidth=s0*.06;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle='#5b5470';c.lineWidth=s0*.03;c.stroke()}
    shape(c,cam,[[-SIDE,-.045,-HALF],[SIDE,-.045,-HALF],[SIDE,0,-HALF],[-SIDE,0,-HALF]],'#0c1c52');
    const [,y0]=cam.at(0,0,HALF),[,y1]=cam.at(0,0,-HALF),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,look.b);g.addColorStop(1,look.a);
    shape(c,cam,[[-SIDE,0,-HALF],[-SIDE,0,HALF],[SIDE,0,HALF],[SIDE,0,-HALF]],g);
    const [x2,y2,s2]=cam.at(-.2,0,.1),shine=c.createRadialGradient(x2,y2,0,x2,y2,s2*1.25);shine.addColorStop(0,'#ffffff3d');shine.addColorStop(1,'#ffffff00');shape(c,cam,[[-SIDE,0,-HALF],[-SIDE,0,HALF],[SIDE,0,HALF],[SIDE,0,-HALF]],shine);
    line([-SIDE,HALF-.011],[SIDE,HALF-.011],.03);line([-SIDE,-HALF+.011],[SIDE,-HALF+.011],.022);line([-SIDE+.011,-HALF],[-SIDE+.011,HALF],.022);line([SIDE-.011,-HALF],[SIDE-.011,HALF],.022);line([0,-HALF],[0,HALF],.008);
    // the net gets a picture of its own, because the ball can be behind it
    const [nv,n]=sheet(W,H,k),[l,t0]=cam.at(-POST,NET,0),[r,b0,ns0]=cam.at(POST,0,0);
    n.fillStyle='#05011060';n.fillRect(l,t0,r-l,b0-t0);n.strokeStyle='#d8ccff6b';n.lineWidth=Math.max(.6,ns0*.004);
    n.beginPath();for(let x=l;x<=r;x+=ns0*.034){n.moveTo(x,t0);n.lineTo(x,b0)}for(let y=t0;y<=b0;y+=ns0*.03){n.moveTo(l,y);n.lineTo(r,y)}n.stroke();
    n.fillStyle='#fff';n.fillRect(l,t0-ns0*.006,r-l,Math.max(2,ns0*.022));
    for(const x of [l,r]){n.fillStyle='#120522';n.fillRect(x-ns0*.018,t0-ns0*.02,ns0*.036,b0-t0+ns0*.05);n.fillStyle='#b9a8e8';n.fillRect(x-ns0*.008,t0-ns0*.01,ns0*.016,b0-t0+ns0*.03)}
    return {table:cv,net:nv,box:[Math.floor(l-8),Math.floor(t0-8),Math.ceil(r-l+16),Math.ceil(b0-t0+20)]};
  }

  // ---- one player's window
  function create(canvas,who){
    const c=canvas.getContext('2d',{alpha:false}),view={who,s:who?-1:1};
    let cam,k=1,hall,table,looks='',trail=[],rings=[],sparks=[],shake=0,cheer=0,lunge={t:9,u:0,y:0,turn:0},foe={x:0,t:9,mood:'',since:9},now=0;
    view.size=(W,H,scale,look)=>{
      const name=[W,H,scale,look.a].join();if(name===looks)return;looks=name;k=scale;
      canvas.width=Math.round(W*k);canvas.height=Math.round(H*k);cam=view.cam=camera(W,H);hall=paintHall(cam,k,look);table=paintTable(cam,k,look);
    };
    view.repaint=()=>{looks=''};   // the lettering font arrived after the first picture
    view.under=(x,y)=>cam.under(x,y,.2);
    view.reset=()=>{trail=[];rings=[];sparks=[];shake=cheer=0;lunge.t=9;foe.mood='';foe.since=9};
    // What happened on the table since the last frame, for things that move a while: rings, sparks, the swing, the crowd.
    view.tell=(m,e,calmly)=>{
      const own=e.by===who,b=m.ball;
      if(e.type==='hit'){
        trail=[];
        if(own){const p=m.players[who];lunge={t:0,u:b.x*view.s-p.u,y:b.y,turn:p.sweep||(b.x*view.s-p.u>0?.5:-.5),hard:e.power||0}}
        else{foe.t=0;foe.hard=e.power||0}
        sparks.push({x:b.x,y:b.y,z:b.z,t:0,big:e.smash?1.9:1,tone:e.smash?'#ffb02e':'#fff'});
        if(e.smash&&!calmly)shake=.32;
      }
      if(e.type==='bounce')rings.push({x:e.x,z:e.z,t:0,tone:e.spin<-.3?'#7cc7ff':e.spin>.45?'#ffd257':'#fff'});
      if(e.type==='point'){foe.mood=e.to===who?'sad':'glad';foe.since=0;cheer=e.smash||e.ace||e.rally>14?1.5:e.rally>8?.8:.35}
      if(e.type==='match'||e.type==='game'){cheer=2.4;foe.mood=e.to===who?'sad':'glad';foe.since=0}
      if(e.type==='ready')foe.mood='';
    };
    function drawBall(m){
      const b=m.ball,u=b.x*view.s,w=b.z*view.s,[x,y,s]=cam.at(u,b.y,w),r=Math.max(3,s*.0265),fast=Math.hypot(b.vx,b.vz),flying=m.phase!=='serve'&&m.phase!=='toss';
      const hot=m.smash&&flying,tone=hot?'255,140,40':b.spin<-.3?'110,200,255':b.spin>.45?'255,214,90':'255,255,255';
      if(flying&&trail.length>1)for(let i=1;i<trail.length;i++){const [p,q]=[trail[i-1],trail[i]],a=i/trail.length;c.strokeStyle='rgba('+tone+','+(a*(hot?.75:.42)).toFixed(3)+')';c.lineWidth=r*(hot?2.2:1.7)*a;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}
      if(hot)disc(c,x,y,r*2,'#ff8a1f55');
      disc(c,x,y,r+1.2,'#2a1038');const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(1,fast>7?'#ffd9a0':'#ffe7c4');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    }
    function drawShadow(m){
      const b=m.ball,u=b.x*view.s,w=b.z*view.s,on=Math.abs(u)<=SIDE&&Math.abs(w)<=HALF&&b.y>0,y=on?.001:FLOOR;
      if(b.y<y)return;
      const [x,sy,s]=cam.at(u,y,w),high=clamp((b.y-y)/1.1,0,1),r=Math.max(2.5,s*(.026+.02*high));oval(c,x,sy,r*1.25,r*.55,'rgba(5,1,18,'+(.62-.38*high)+')');
    }
    function drawFoe(m,look,id,dt){
      const p=m.players[1-who],u=-p.u,w=-p.w;   // their right is my left
      foe.x+=(u+.3-foe.x)*(1-Math.exp(-dt*9));foe.t+=dt;foe.since+=dt;
      const pic=person(id),jump=foe.mood==='glad'?Math.abs(Math.sin(foe.since*9))*.09*Math.max(0,1-foe.since/1.3):0,down=foe.mood==='sad'?.05*Math.min(1,foe.since*4):0;
      const [x,y,s]=cam.at(foe.x,-.2+jump-down+Math.abs(Math.sin(now*5.2))*.012,w+.34);
      if(pic){
        const h=pic.tall*s,wide=h*pic.w/pic.h,lean=clamp((u+.3-foe.x)*-.5,-.2,.2)+(foe.mood==='sad'?Math.sin(foe.since*14)*.05*Math.max(0,1-foe.since):0),pump=1+.05*Math.max(0,1-foe.t/.16);
        c.save();c.translate(x,y);c.rotate(lean);c.scale(1/pump,pump);if(pic.glow)c.globalCompositeOperation='lighter';
        c.drawImage(pic.image,pic.x,pic.y,pic.w,pic.h,-wide/2,-h*(pic.glow?.86:1),wide,h);c.restore();
      }
      // The paddle, and the glove that holds it.
      const hit=Math.max(0,1-foe.t/.22),[px,py,ps]=cam.at(u,p.y-.01+hit*.03,w-hit*.12);
      return ()=>paddle(c,px,py,ps*.088,-.35-clamp(p.vu,-2,2)*.12+hit*(.9+foe.hard*.5)*(p.sweep<0?-1:1),1-hit*.35,look,'#fff8e6');
    }
    function drawOwn(m,look,dt){
      const p=m.players[who];lunge.t+=dt;
      const hit=Math.max(0,1-lunge.t/.2),reach=Math.max(0,1-lunge.t/.13),[x,y,s]=cam.at(p.u+lunge.u*reach,mix(p.y,lunge.y,reach),p.w+hit*.16);
      // See-through while the ball is behind it, so nothing is ever hidden.
      const [bx,by]=cam.at(m.ball.x*view.s,m.ball.y,m.ball.z*view.s),r=s*.094,cover=m.phase==='rally'&&m.by!==who&&Math.hypot(bx-x,by-y)<r*1.5;
      c.save();c.globalAlpha=cover?.6:1;oval(c,x,cam.at(p.u,0,p.w)[1]+s*.12,r*1.1,r*.24,'#05011247');
      paddle(c,x,y,r*(1+hit*.1),.32+clamp(p.vu,-3,3)*.1+hit*lunge.turn*1.15,1-hit*.3,look,'#fff');c.restore();
    }
    // Where to stand: a ring around the spot the ball will come to. It closes as the ball gets there.
    function drawHelp(m){
      const p=m.players[who];if(m.phase!=='rally'||m.by===who||m.touched)return;
      const plan=m.foresee(who);if(!plan||!m.far&&m.serving&&!m.own)return;
      const b=m.ball,left=clamp((b.z*view.s-plan.w)/2.6,0,1),[x,y,s]=cam.at(plan.u,plan.y,plan.w),r=s*(.075+.26*left),near=Math.abs(plan.u-p.u)<p.reach*.8;
      c.lineWidth=Math.max(2,s*.012);c.strokeStyle=near?'rgba(150,255,170,'+(.95-left*.45)+')':'rgba(255,240,130,'+(.95-left*.45)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
      const [x0,y0]=cam.at(plan.u,0,clamp(plan.w,-1.9,-.6));c.setLineDash([4,6]);c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+r);c.lineTo(x0,Math.max(y0,y+r));c.stroke();c.setLineDash([]);
    }
    view.draw=(m,o,dt)=>{
      now+=dt;const {W,H}=cam;c.setTransform(k,0,0,k,0,0);
      if(shake>0){shake=Math.max(0,shake-dt);const a=shake*W*.02;c.translate((Math.random()-.5)*a,(Math.random()-.5)*a)}
      cheer=Math.max(0,cheer-dt);
      if(cheer&&!o.calm){c.drawImage(hall.back,0,0,W,H);const a=Math.min(1,cheer)*H*.012;c.drawImage(hall.crowd,0,-Math.abs(Math.sin(now*11))*a,W,H);c.drawImage(hall.front,0,0,W,H)}
      else c.drawImage(hall.all,0,0,W,H);
      const w=m.ball.z*view.s,behind=w>2.05;
      if(m.phase!=='serve'){const q=cam.at(m.ball.x*view.s,m.ball.y,w);trail.push(q);if(trail.length>11)trail.shift()}else trail=[];
      if(behind){drawShadow(m);drawBall(m)}
      const swing=drawFoe(m,o.foe,o.foeId,dt),early=-m.players[1-who].w>HALF;
      if(early)swing();
      c.drawImage(table.table,0,0,W,H);
      for(const r of rings){r.t+=dt;const [x,y,s]=cam.at(r.x*view.s,0,r.z*view.s),q=s*(.03+r.t*.42),a=Math.max(0,1-r.t/.34);c.strokeStyle=r.tone;c.globalAlpha=a*.8;c.lineWidth=Math.max(1,s*.012*a);c.beginPath();c.ellipse(x,y,q,q*.42,0,0,TAU);c.stroke();c.globalAlpha=1}
      rings=rings.filter(r=>r.t<.34);
      if(!behind)drawShadow(m);
      if(!early)swing();
      if(!behind&&w>0)drawBall(m);
      const [nx,ny,nw,nh]=table.box;c.drawImage(table.net,nx*k,ny*k,nw*k,nh*k,nx,ny,nw,nh);
      if(o.help)drawHelp(m);
      if(w<=0)drawBall(m);
      drawOwn(m,o.own,dt);
      for(const p of sparks){p.t+=dt;const a=Math.max(0,1-p.t/.2),[x,y,s]=cam.at(p.x*view.s,p.y,p.z*view.s);c.globalAlpha=a;burstStar(c,x,y,s*.075*p.big*(1+p.t*4),8,p.tone,p.t*3,.35);c.globalAlpha=1}
      sparks=sparks.filter(p=>p.t<.2);
    };
    return view;
  }
  return {create,PADDLES,TABLES,paddle,person,drawPig};
})();
