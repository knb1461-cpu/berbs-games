// The loading screen: an empty pool hall at night, drawn with a few hundred lines on a small canvas, so it is there before the
// real graphics are. It never makes anybody wait: it goes away as soon as everything is loaded.
import {h,wordmark} from './dom.js';
import {GAME} from './data.js';
import {clamp,smooth,TAU} from './math.js';

export const LINES=['RACKING THE BALLS...','POLISHING THE 8-BALL...','CALCULATING QUESTIONABLE PHYSICS...','COUNTING YOUR MONEY...','DOWNLOADING MORE RAM...','CLEANING THE POOL TABLE...','FINDING THE MISSING CUE STICK...','LOADING UNNECESSARY CHAOS...','DEFINITELY NOT RIGGING THE GAME...','TEACHING THE BALLS HOW TO ROLL...','PREPARING ABSOLUTELY NORMAL GAMEPLAY...'];
// Sometimes something is not right. Only for the eyes. chance: out of one
export const RARE=[['warning',.00001],['exe',.0001],['figure',.001],['red',.005],['eight',.01]];
export function rare(rnd=Math.random){const x=rnd();let sum=0;for(const [id,p] of RARE){sum+=p;if(x<sum)return id}return ''}
const COLORS=['#f3ead6','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ea6a14','#0c7a43','#7a1625','#0a0b0e','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ea6a14','#0c7a43','#7a1625'];

export class Loader{
  constructor(ui){this.ui=ui;this.box=null;this.k=0;this.open=false;this.rnd=Math.random;this.onrare=()=>{};this.still=false}
  // dest: what is being prepared, in words
  show(dest=''){
    if(this.open)return;this.open=true;this.t=0;this.k=this.seen=0;this.kind=rare(this.rnd);if(this.kind)this.onrare(this.kind);if(this.box)this.box.remove();const line=LINES[Math.floor(this.rnd()*LINES.length)];this.line=line;
    this.cv=h('canvas',{width:480,height:270,'aria-hidden':'true'});this.box=h('div',{class:'loader '+this.kind,role:'status','aria-label':'Loading'},this.cv,h('div',{class:'scan','aria-hidden':'true'}),h('div',{class:'ltext'},h('div',{class:'llogo',html:this.kind==='exe'?'<span class="word plain">POOL24Z.exe</span>':wordmark(GAME.title)}),this.kind==='warning'?h('p',{class:'lwarn'},'YOU ARE NOT SUPPOSED TO BE HERE.'):null),
      h('div',{class:'lfoot'},this.msg=h('b',{},line),h('div',{class:'bar'},this.bar=h('i')),h('div',{class:'lrow'},this.step=h('span',{},dest),this.pct=h('span',{},'0%'))),h('div',{class:'lver'},`${GAME.version} ${GAME.stage} · ${GAME.update}`));
    this.ui.root.append(this.box);this.last=performance.now();this.since=this.last;const run=()=>{if(!this.box)return;const t=performance.now();if(t-this.drawn<30){this.raf=requestAnimationFrame(run);return}const dt=Math.min(.1,(t-this.last)/1000);this.last=this.drawn=t;this.t+=dt;this.paint(dt);this.raf=requestAnimationFrame(run)};this.drawn=0;this.paint(0);this.raf=requestAnimationFrame(run);
  }
  // Real progress only: how many of the steps are done. text: what is being done right now
  set(k,text){if(!this.open)return;this.k=Math.max(this.k,clamp(k,0,1));if(text)this.step.textContent=text;this.bar.style.width=Math.round(this.k*100)+'%';this.pct.textContent=Math.round(this.k*100)+'%'}
  // The game is already running underneath and takes clicks while this fades away
  hide(){if(!this.open)return;this.set(1);this.open=false;const b=this.box,raf=()=>{if(this.box===b){this.box=null;cancelAnimationFrame(this.raf)}b.remove()};b.classList.add('gone');setTimeout(raf,this.still?60:480)}
  // ── the picture ──
  // A real little room: points in meters, one camera that moves forward very slowly
  paint(){
    const c=this.cv.getContext('2d',{alpha:false}),W=480,H=270,t=this.t,red=this.kind==='red',f=300,cz=-4.6+(this.still?0:Math.sin(t*.12)*.25),cy=1.62,cx=this.still?0:Math.sin(t*.09)*.3;
    const P=(x,y,z)=>{const d=Math.max(.12,z-cz);return [W/2+(x-cx)*f/d,H*.46-(y-cy)*f/d,d]},poly=(l,s)=>{c.fillStyle=s;c.beginPath();l.forEach((p,i)=>{const q=P(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fill()},flick=i=>this.still?1:(Math.sin(t*(1.1+i*.37)+i*9)>.985||(i===2&&Math.sin(t*23)*Math.sin(t*3.1)>.72)?.35:1),tint=red?'255,40,30':'214,232,205';
    c.fillStyle='#030309';c.fillRect(0,0,W,H);const X=4.4,top=3,far=17;
    for(let z=-3;z<far;z+=2){const a=Math.exp(-(z+3)*.1),q=red?[46,8,8]:[24,26,30],k=(a*(.9+.1*((z/2)&1)));const s=m=>`rgb(${q.map(v=>Math.round(v*k*m)).join()})`;poly([[-X,0,z],[X,0,z],[X,0,z+2],[-X,0,z+2]],s(.85));poly([[-X,top,z],[X,top,z],[X,top,z+2],[-X,top,z+2]],s(.55));for(const q1 of [-X,X])poly([[q1,0,z],[q1,top,z],[q1,top,z+2],[q1,0,z+2]],s(z%4?1.25:1.1));for(const q1 of [-X,X])poly([[q1,0,z],[q1,1.05,z],[q1,1.05,z+2],[q1,0,z+2]],red?`rgba(60,6,10,${.5*a})`:`rgba(70,34,120,${.4*a})`)}
    poly([[-X,0,far],[X,0,far],[X,top,far],[-X,top,far]],'#020206');
    for(let i=0;i<7;i++){const z=-2+i*2.7,a=Math.exp(-(z+3)*.085)*flick(i);poly([[-.75,top-.03,z],[.75,top-.03,z],[.75,top-.03,z+.36],[-.75,top-.03,z+.36]],`rgba(${tint},${.95*a})`);poly([[-1.5,.01,z-.5],[1.5,.01,z-.5],[1.5,.01,z+.9],[-1.5,.01,z+.9]],`rgba(${tint},${.05*a})`)}
    if(this.kind==='figure'){const [x,y,d]=P(1.35,0,13.2),s=f/d;c.fillStyle='#000';c.fillRect(x-.17*s,y-1.35*s,.34*s,1.35*s);c.beginPath();c.arc(x,y-1.52*s,.15*s,0,TAU);c.fill();c.fillRect(x-.3*s,y-1.3*s,.1*s,.85*s);c.fillRect(x+.2*s,y-1.3*s,.1*s,.85*s)}
    // the table, its lamp and the light on the cloth
    const L=1.35,D=.68,y=.8,z0=.35,box=(x0,x1,y0,y1,za,zb,front,up)=>{poly([[x0,y0,za],[x1,y0,za],[x1,y1,za],[x0,y1,za]],front);if(up)poly([[x0,y1,za],[x1,y1,za],[x1,y1,zb],[x0,y1,zb]],up)};
    for(const sx of [-1,1])box(sx*L-.1,sx*L+.1,0,y-.1,z0-D+.05,z0-D+.2,'#150b07');box(-L-.16,L+.16,y-.2,y+.05,z0-D-.14,z0+D+.14,'#24130b','#3b2213');poly([[-L,y+.055,z0-D],[L,y+.055,z0-D],[L,y+.055,z0+D],[-L,y+.055,z0+D]],red?'#5a1a14':'#0e6a43');
    const g=P(0,y+.06,z0),glow=c.createRadialGradient(g[0],g[1],4,g[0],g[1],120);glow.addColorStop(0,`rgba(${red?'255,90,60':'255,236,180'},.42)`);glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.save();c.beginPath();[[-L,y+.055,z0-D],[L,y+.055,z0-D],[L,y+.055,z0+D],[-L,y+.055,z0+D]].forEach((p,i)=>{const q=P(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.clip();c.fillRect(0,0,W,H);c.restore();
    for(const sx of [-1,0,1])for(const sz of [-1,1]){const q=P(sx*L*.985,y+.06,z0+sz*D*.97);c.fillStyle='#020203';c.beginPath();c.ellipse(q[0],q[1],f/q[2]*.075,f/q[2]*.04,0,0,TAU);c.fill()}
    // balls that turn around the 8 above the table
    const list=[];for(let i=0;i<15;i++){const id=i+1;if(id===8)continue;const k=(i>7?i-1:i)/14*TAU+(this.still?0:t*.55);list.push([Math.cos(k)*.92,y+.5+Math.sin(k*2+t*.6)*.05,z0+Math.sin(k)*.5,.062,id])}list.push([0,y+.56+(this.still?0:Math.sin(t*1.3)*.03),z0,.115,8]);
    const gone=this.kind==='eight'?smooth(.35,.9,t):0;list.sort((a,b)=>b[2]-a[2]);for(const [x,by,z,r,id] of list){const q=P(x,by,z),s=f/q[2]*r*(id===8?1:1-gone);if(s<.3)continue;const m=c.createRadialGradient(q[0]-s*.3,q[1]-s*.42,s*.06,q[0],q[1],s),col=red&&id!==8?'#a02018':COLORS[id];m.addColorStop(0,'#fff');m.addColorStop(.17,id>8?'#f3ead6':col);m.addColorStop(.75,col);m.addColorStop(1,'#050508');c.fillStyle=m;c.beginPath();c.arc(q[0],q[1],s,0,TAU);c.fill();
      const a=t*1.4+id*1.7,nx=Math.sin(a)*(id===8?.25:.75);if(Math.cos(a)>.05||id===8){const e=id===8?1:Math.cos(a);c.fillStyle='#f3ead6';c.beginPath();c.ellipse(q[0]+nx*s*.55,q[1]+s*.05,s*.44*Math.max(.25,e),s*.44,0,0,TAU);c.fill();c.fillStyle='#0a0b0e';c.font=`700 ${Math.max(4,s*.62)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(id,q[0]+nx*s*.55,q[1]+s*.09)}}
    const l=P(0,2.06,z0),s=f/l[2],cone=c.createLinearGradient(0,l[1],0,g[1]);cone.addColorStop(0,`rgba(${red?'255,70,50':'255,236,190'},.2)`);cone.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=cone;c.beginPath();c.moveTo(l[0]-.5*s,l[1]);c.lineTo(l[0]+.5*s,l[1]);c.lineTo(g[0]+1.35*s,g[1]);c.lineTo(g[0]-1.35*s,g[1]);c.fill();c.fillStyle='#123527';c.beginPath();c.moveTo(l[0]-.55*s,l[1]);c.lineTo(l[0]+.55*s,l[1]);c.lineTo(l[0]+.3*s,l[1]-.2*s);c.lineTo(l[0]-.3*s,l[1]-.2*s);c.fill();c.fillStyle=red?'#ff6a50':'#fff1c8';c.fillRect(l[0]-.5*s,l[1]-1,s,2.4);c.strokeStyle='#0a0a0c';c.beginPath();c.moveTo(l[0],l[1]-.2*s);c.lineTo(l[0],0);c.stroke();
    // purple light from the sides, an old tape over everything
    for(const sx of [0,W]){const q=c.createRadialGradient(sx,H*.62,0,sx,H*.62,210);q.addColorStop(0,red?'rgba(160,10,10,.3)':'rgba(128,52,220,.34)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,W,H)}
    if(!this.still){for(let i=0;i<150;i++){const v=Math.random()*255|0;c.fillStyle=`rgba(${v},${v},${v},.13)`;c.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*3,1)}const y1=(t*37)%(H+60)-30;c.fillStyle='rgba(220,220,255,.045)';c.fillRect(0,y1,W,16);if(Math.sin(t*2.3)>.97)c.drawImage(this.cv,0,y1,W,10,3,y1,W,10)}
    const n=Math.floor(t/1.5);if(n!==this.turned){this.turned=n;if(n){let m;do m=LINES[Math.floor(Math.random()*LINES.length)];while(m===this.line);this.line=m;this.msg.textContent=m}}
  }
}
