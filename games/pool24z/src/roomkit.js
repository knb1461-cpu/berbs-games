// The kit for the maps of the Massive Chaos Update. A map says how big it is, what its walls are made of, what stands in it and where
// light comes from. The kit turns that into a room like the seven old ones. Light is worked out while the map loads, in a few
// thousandths of a second, instead of being stored in big files.
import {F,wall,floor,ceiling,black,steel,at} from './props.js';
import {TAU,Q,clamp,mix,random} from './math.js';
import {FONT,TEXT} from './paint.js';
import {EX,EZ,LAMP} from './model.js';

// ── light ──
// Light of a room for every corner of a mesh, three bytes each, the way view.js wants it. l: lights {p, to, c, n, wide, r}
export function quickLight(room,m){
  const L=room.look||{},up=L.up||[.2,.2,.24],down=L.down||[.08,.07,.07],key=L.key||{d:[0,1,0],c:[0,0,0]},kl=Math.hypot(...key.d)||1,lamp=L.lamp||[1,.86,.66],pw=L.hang?0:L.power??1,box=L.box,P=m.pos,N=m.nor,n=m.count,out=new Uint8Array(n*3),ls=(room.lights||[]).map(l=>{const a=l.p,b=l.to||l.p,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];return {a,d,q:d[0]*d[0]+d[1]*d[1]+d[2]*d[2],c:l.c,n:l.n,r:(l.r||.3)**2+.12}}),bx=EX+.04,bz=EZ+.04;
  // Is the table between a place and a light?
  const hidden=(x,y,z,a,b,c)=>{if((y>.05)===(b>.05))return 0;const t=(-.06-y)/(b-y);if(t<0||t>1)return 0;const u=Math.abs(x+(a-x)*t)-bx,w=Math.abs(z+(c-z)*t)-bz,k=Math.max(u,w);return k<-.12?1:k>.12?0:(.12-k)/.24};
  for(let i=0;i<n;i++){
    const j=i*3,x=P[j],y=P[j+1],z=P[j+2],nx=N[j],ny=N[j+1],nz=N[j+2],h=ny*.5+.5;let ao=1;
    if(box){const d=[x-box[0][0],box[1][0]-x,z-box[0][2],box[1][2]-z,y-box[0][1],box[1][1]-y];for(let k=0;k<6;k++)if(d[k]>-.05&&d[k]<.9){const f=k<2?nx*(k?-1:1):k<4?nz*(k===3?-1:1):ny*(k===5?-1:1);if(f<.6)ao*=1-.3*Math.exp(-Math.max(0,d[k])*3.4)}}
    const under=Math.abs(x)<bx&&Math.abs(z)<bz&&y<-.05?clamp(1-Math.min(bx-Math.abs(x),bz-Math.abs(z))*1.5,.22,1):1;ao*=under;
    let r=mix(down[0],up[0],h)*ao,g=mix(down[1],up[1],h)*ao,b=mix(down[2],up[2],h)*ao;const kd=nx*key.d[0]/kl+ny*key.d[1]/kl+nz*key.d[2]/kl;if(kd>0&&!hidden(x,y,z,x+key.d[0]*40,y+key.d[1]*40,z+key.d[2]*40)){r+=key.c[0]*kd;g+=key.c[1]*kd;b+=key.c[2]*kd}
    if(pw&&y<LAMP.y){const dx=clamp(x,-LAMP.hx,LAMP.hx)-x,dy=LAMP.y-y,dz=-z,q=dx*dx+dy*dy+dz*dz,l=Math.sqrt(q),e=(nx*dx+ny*dy+nz*dz)/l;if(e>0){const k=e*dy/l*.75/(q*.9+.05)*(1-hidden(x,y,z,x+dx,LAMP.y,0))*pw;r+=lamp[0]*k;g+=lamp[1]*k;b+=lamp[2]*k}}
    for(const s of ls){let t=s.q?((x-s.a[0])*s.d[0]+(y-s.a[1])*s.d[1]+(z-s.a[2])*s.d[2])/s.q:0;t=clamp(t,0,1);const a=s.a[0]+s.d[0]*t,c=s.a[1]+s.d[1]*t,d=s.a[2]+s.d[2]*t,dx=a-x,dy=c-y,dz=d-z,q=dx*dx+dy*dy+dz*dz,l=Math.sqrt(q)||1;let e=(nx*dx+ny*dy+nz*dz)/l;e=(e+.12)/1.12;if(e<=0)continue;let k=e/(q*.55+s.r);if(s.n){const o=-(dx*s.n[0]+dy*s.n[1]+dz*s.n[2])/l;k*=clamp(o*1.1+.25,0,1)}if(k<.002)continue;k*=(1-hidden(x,y,z,a,c,d));r+=s.c[0]*k;g+=s.c[1]*k;b+=s.c[2]*k}
    out[j]=Math.min(255,Math.sqrt(Math.max(0,r)/4)*255);out[j+1]=Math.min(255,Math.sqrt(Math.max(0,g)/4)*255);out[j+2]=Math.min(255,Math.sqrt(Math.max(0,b)/4)*255);
  }
  return out;
}

// ── signs: small pictures on one sheet ──
// list: {name: [x, y, w, h, paint(g, w, h)]}
export function sheet(size,list){
  const uv=(n,k=0)=>{const [x,y,w,h]=list[n];return [(x+k)/size,(y+k)/size,(x+w-k)/size,(y+h-k)/size]};
  return {uv,size,paint(g){g.fillStyle='#808080';g.fillRect(0,0,size,size);for(const n in list){const [x,y,w,h,f]=list[n];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g,w,h);g.restore()}}};
}
// Words on a colored plate
export const words=(text,{bg='#14161c',c='#ffffff',font=FONT,size=null,edge=null,sub=null,y=0}={})=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const l=[].concat(text),s=size||Math.min(h*.72/l.length,w*1.75/Math.max(...l.map(t=>t.length)));g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.font=`${font===TEXT?'700 ':''}${s}px ${font}`;l.forEach((t,i)=>g.fillText(t,w/2,h/2+(i-(l.length-1)/2)*s*1.02+y+(sub?-s*.18:0),w*.94));if(sub){g.font=`600 ${s*.3}px ${TEXT}`;g.fillText(sub,w/2,h/2+s*.62,w*.92)}if(edge){g.strokeStyle=edge;g.lineWidth=Math.max(3,h*.04);g.strokeRect(g.lineWidth,g.lineWidth,w-g.lineWidth*2,h-g.lineWidth*2)}};

// ── furniture ──
export const K={
  panel(m,x,y,z,w,d,{c='#f4ffe6',g=3}={}){m.use('#d8dad0',{r:.7});m.box(x,y-.03,z,w+.06,.035,d+.06,{skip:'+y'});m.use(c,{r:.9,g});m.quad([x-w/2,y-.034,z-d/2],[x+w/2,y-.034,z-d/2],[x+w/2,y-.034,z+d/2],[x-w/2,y-.034,z+d/2],{cut:2})},
  tube(m,x,y,z,l,{c='#e9f4ff',g:gg=3.2,ry=0}={}){m.in(()=>{m.use('#c9ccd0',{r:.5});m.box(0,0,0,l+.08,.05,.1);m.use(c,{r:.9,g:gg});m.rod([-l/2,-.02,0],[l/2,-.02,0],.018,.018,{sides:6})},x,y,z,0,ry,0)},
  arcade(m,x,z,ry,{c='#3a1f78',s='#35d6ff',uv=null,top='#ff3fd0',y=F}={}){at(m,x,z,ry,()=>{m.use(c,{r:.35});m.box(0,0,0,.68,.86,.72,{bevel:.01});m.box(0,.86,-.14,.68,.92,.44,{bevel:.01});m.in(()=>{m.use('#101014',{r:.4});m.box(0,0,0,.62,.05,.34);for(const [a,q] of [[-.17,'#ffdf3a'],[.06,'#ff4040'],[.15,'#3aff7a'],[.24,'#3a9aff']]){m.use(q,{r:.3,g:.5});if(a<0)m.rod([a,.05,0],[a,.13,0],.012,.012,{sides:6}),m.ball(a,.14,0,.026,.026,.026,{sides:8});else m.rod([a,.05,0],[a,.062,0],.02,.02,{sides:8})}},0,.86,.2,.16);if(uv)m.use('#ffffff',{t:'sign',r:.3,g:1.5});else m.use(s,{r:.3,g:1.3});m.quad([-.27,1.02,.085],[.27,1.02,.085],[.27,1.42,.0825],[-.27,1.42,.0825],{uv,cut:1});m.use(top,{r:.5,g:2});m.box(0,1.62,.1,.6,.14,.06);m.use('#0a0a0c',{r:.8});for(const a of [-.1,.1])m.box(a,.42,.362,.1,.14,.01)},y)},
  sofa(m,x,z,ry,w=1.8,c='#3a4a7a',{y=F}={}){at(m,x,z,ry,()=>{m.use(c,{r:.85,t:'velvet'});m.box(0,.08,0,w,.3,.8,{bevel:.05});m.box(0,.3,-.33,w,.5,.22,{bevel:.07});for(const s of [-1,1])m.box(s*(w/2-.09),.26,.02,.2,.32,.76,{bevel:.06});const n=Math.max(2,Math.round(w/.8));for(let i=0;i<n;i++)m.box((i+.5)/n*(w-.36)-w/2+.18,.36,.07,(w-.36)/n-.02,.12,.58,{bevel:.045})},y)},
  column(m,x,z,r,top,c='#c9c2b2',o={}){m.loose(()=>{m.use(c,{r:.7,...o});m.in(()=>m.lathe([[r*1.35,0],[r*1.35,.1],[r,.16],[r*.94,top-F-.2],[r*1.3,top-F-.08],[r*1.3,top-F]],{sides:16}),x,F,z)})},
  pillar(m,x,z,w,top,c,o={}){m.loose(()=>{m.use(c,{r:.85,...o});m.box(x,F,z,w,top-F,w,{skip:'-y+y'})})},
  shelf(m,x,z,ry,w=1.2,h=1.8,{c='#6b4a2c',n=4,fill=null,y=F,d=.32}={}){at(m,x,z,ry,()=>{m.use(c,{r:.6,t:'wood'});for(const s of [-1,1])m.box(s*(w/2-.015),0,0,.03,h,d);for(let i=0;i<=n;i++)m.box(0,i*(h-.03)/n,0,w,.03,d);if(fill)for(let i=0;i<n;i++)fill(m,i,i*(h-.03)/n+.03,(h-.03)/n-.03,w-.06)},y)},
  desk(m,x,z,ry,w=1.6,d=.7,{c='#3a2a20',leg='#15161a',h=.74,y=F,t='wood'}={}){at(m,x,z,ry,()=>{m.use(c,{r:.45,t});m.box(0,h-.04,0,w,.04,d,{bevel:.006});m.use(leg,{r:.5,m:.3});for(const s of [-1,1]){m.box(s*(w/2-.05),0,-d/2+.05,.05,h-.04,.05);m.box(s*(w/2-.05),0,d/2-.05,.05,h-.04,.05)}},y)},
  screen(m,x,y,z,ry,w,h,{uv=null,c='#4aa8ff',g=1.5,stand=true,rx=0,f=0,rim='#0c0d10'}={}){m.in(()=>{m.use(rim,{r:.4});m.box(0,-h/2-.012,-.02,w+.024,h+.024,.03,{bevel:.004});if(stand){m.box(0,-h/2-.12,-.03,.05,.14,.03);m.box(0,-h/2-.13,-.02,.26,.012,.18)}m.use(uv?'#ffffff':c,{t:uv?'sign':'plain',r:.3,g,f});m.quad([-w/2,-h/2,-.003],[w/2,-h/2,-.003],[w/2,h/2,-.003],[-w/2,h/2,-.003],{uv,cut:3})},x,y,z,rx,ry,0)},
  vending(m,x,z,ry,{c='#b3202c',uv=null,g=1.6}={}){at(m,x,z,ry,()=>{m.use(c,{r:.35});m.box(0,0,0,.92,1.85,.78,{bevel:.015});m.use(uv?'#ffffff':'#dff4ff',{t:uv?'sign':'plain',r:.3,g});m.quad([-.38,.66,.394],[.2,.66,.394],[.2,1.72,.394],[-.38,1.72,.394],{uv});if(!uv){const q=['#e8323c','#2f7bff','#ffb02a','#3ac26a','#9a4dff'];for(let j=0;j<5;j++)for(let i=0;i<5;i++){m.use(q[(i+j)%5],{r:.3,g:.5});m.box(-.32+i*.115,.74+j*.2,.4,.07,.12,.02)}}m.use('#14161a',{r:.5});m.box(-.09,.24,.392,.5,.22,.02);m.box(.32,1.0,.392,.13,.42,.02);m.use('#5affa0',{r:.5,g:2});m.box(.32,1.33,.4,.08,.03,.01)})},
  lockers(m,x,z,ry,n=5,c='#35618c'){at(m,x,z,ry,()=>{for(let i=0;i<n;i++){const X=(i-(n-1)/2)*.32;m.use(c,{r:.45,m:.3});m.box(X,.06,0,.31,1.74,.36,{bevel:.006});m.use('#0e1216',{r:.8});for(let k=0;k<4;k++)m.box(X,1.5+k*.05,.182,.16,.014,.004);steel(m);m.box(X+.1,.92,.184,.022,.09,.014)}})},
  door(m,x,y,w,h,{c='#5a3b25',frame='#d9d2c2',glow=null,uv=null}={}){m.use(frame,{r:.7});m.box(x-w/2-.05,y,.02,.1,h+.1,.06);m.box(x+w/2+.05,y,.02,.1,h+.1,.06);m.box(x,y+h,.02,w,.1,.06);m.use(c,{r:.6});m.box(x,y,.01,w,h,.04);m.use('#c9a24a',{r:.3,m:1});m.ball(x+w*.38,y+h*.47,.05,.03,.03,.03,{sides:8});if(glow){m.use(glow,{g:2.6,r:.6});m.box(x,y+h+.16,.03,w*.5,.14,.04)}if(uv){m.use('#ffffff',{t:'sign',r:.5,g:1.4});m.quad([x-w*.4,y+h+.14,.06],[x+w*.4,y+h+.14,.06],[x+w*.4,y+h+.34,.06],[x-w*.4,y+h+.34,.06],{uv})}},
  sign(m,x,y,w,h,uv,{g=0,z=.02,r=.5,frame=null}={}){if(frame){m.use(frame,{r:.5});m.box(x,y-h/2-.03,z/2-.005,w+.06,h+.06,z)}m.use('#ffffff',{t:'sign',r,g});m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],{uv,cut:1.2})},
  window(m,x0,x1,y0,y1,nx,ny,{c='#2a2d33',t=.04,d=.08}={}){m.use(c,{r:.5,m:.4});const w=x1-x0;m.box((x0+x1)/2,y0,0,w,t*1.4,d);m.box((x0+x1)/2,y1-t*1.4,0,w,t*1.4,d);for(let i=0;i<=nx;i++)m.box(mix(x0,x1,i/nx),y0,0,t,y1-y0,d*.8);for(let j=1;j<ny;j++)m.box((x0+x1)/2,mix(y0,y1,j/ny),0,w,t,d*.7)},
  speaker(m,x,z,ry,h=1.3,y=F){at(m,x,z,ry,()=>{black(m,{r:.8});m.box(0,0,0,.62,h,.55,{bevel:.015});const n=Math.max(1,Math.round(h/.5));for(let i=0;i<n;i++)m.in(()=>{m.use('#26272c',{r:.7});m.lathe([[.21,0],[.2,.015],[.06,-.04],[0,-.03]].reverse(),{sides:18});m.use('#5a5d66',{r:.4,m:.6});m.ring(0,.004,0,.215,.012,{sides:18,tube:4})},0,(i+.5)*h/n,.278,Math.PI/2)},y)},
  truss(m,a,b,w=.24){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),n=Math.max(2,Math.round(l/.45)),o=Math.abs(d[1])>l*.7?[[w/2,0,w/2],[-w/2,0,w/2],[w/2,0,-w/2],[-w/2,0,-w/2]]:Math.abs(d[0])>l*.7?[[0,w/2,w/2],[0,-w/2,w/2],[0,w/2,-w/2],[0,-w/2,-w/2]]:[[w/2,w/2,0],[-w/2,w/2,0],[w/2,-w/2,0],[-w/2,-w/2,0]],p=(k,t)=>[0,1,2].map(i=>a[i]+d[i]*t+o[k][i]);steel(m,{r:.45});for(let k=0;k<4;k++)m.rod(p(k,0),p(k,1),.018,.018,{sides:5});for(let i=0;i<n;i++)for(const [q,r] of [[0,1],[2,3],[0,2],[1,3]])m.rod(p(i%2?q:r,i/n),p(i%2?r:q,(i+1)/n),.009,.009,{sides:4,caps:false})},
  cart(m,x,z,ry,{c='#aab2ba',y=F,fill=false}={}){at(m,x,z,ry,()=>{m.use(c,{r:.3,m:1});const R=(a,b)=>m.rod(a,b,.008,.008,{sides:4,caps:false}),A=[[-.24,.45,-.35],[.24,.45,-.35],[.2,.5,.4],[-.2,.5,.4]],B=[[-.3,.92,-.45],[.3,.92,-.45],[.25,.86,.45],[-.25,.86,.45]];for(let i=0;i<4;i++){const j=(i+1)%4;for(let k=0;k<=3;k++)R(A[i].map((v,q)=>mix(v,B[i][q],k/3)),A[j].map((v,q)=>mix(v,B[j][q],k/3)));for(let k=0;k<6;k++)R(A[i].map((v,q)=>mix(v,A[j][q],k/6)),B[i].map((v,q)=>mix(v,B[j][q],k/6)))}for(let k=0;k<6;k++)R([mix(-.24,.24,k/5),.45,-.35],[mix(-.2,.2,k/5),.5,.4]);for(const s of [-1,1]){R([s*.22,.45,-.33],[s*.24,.1,-.38]);R([s*.24,.14,-.38],[s*.2,.12,.42]);m.rod([s*.3,.92,-.45],[s*.3,1.0,-.56],.01,.01,{sides:5})}m.use('#c8202c',{r:.5});m.rod([-.3,1.0,-.56],[.3,1.0,-.56],.018,.018,{sides:7});black(m);for(const s of [-1,1])for(const b of [-1,1])m.in(()=>m.rod([-.012,0,0],[.012,0,0],.055,.055,{sides:10}),s*.22,.055,b*.4);if(fill){const r=random(7);for(let i=0;i<9;i++){m.use(['#e8323c','#ffb02a','#3a7bff','#3ac26a'][i%4],{r:.5});m.box((r()-.5)*.3,.5+r()*.16,(r()-.5)*.5,.14,.16,.12)}}},y)},
  bed(m,x,z,ry,{w=1.5,l=2.05,c='#2f4f8a',wood='#4a2f1e'}={}){at(m,x,z,ry,()=>{m.use(wood,{r:.5,t:'wood'});m.box(0,.12,0,w+.06,.2,l+.04,{bevel:.01});m.box(0,.1,-l/2-.03,w+.1,.9,.06,{bevel:.012});m.use('#e9e6de',{r:.95});m.box(0,.32,0,w,.2,l,{bevel:.05});m.use(c,{r:.95,t:'velvet'});m.box(0,.44,.24,w+.05,.13,l*.74,{bevel:.045});m.use('#f4f1ea',{r:.95});for(const s of w>1.2?[-1,1]:[0])m.box(s*w*.24,.5,-l/2+.27,w>1.2?w*.42:w*.7,.13,.38,{bevel:.055})})},
  lantern(m,x,y,z,r=.16,c='#d8202a',up=.5){m.in(()=>{m.use('#1a1210',{r:.8});m.rod([0,r*.9,0],[0,r+up,0],.004,.004,{sides:4,caps:false});m.use(c,{r:.7,g:1.5});m.ball(0,0,0,r,r*.82,r,{sides:12});m.use('#e9b94a',{r:.4,m:.8});for(const s of [-1,1])m.lathe([[r*.4,s*r*.76-.014],[r*.42,s*r*.76+.014]],{sides:10});m.rod([0,-r*.8,0],[0,-r*1.5,0],.012,.006,{sides:5})},x,y,z)},
  rug(m,x,z,w,d,c,{edge='#e2c98a',t='carpet'}={}){m.use(edge,{r:.95,t,thin:1});m.quad([x-w/2,F+.006,z+d/2],[x+w/2,F+.006,z+d/2],[x+w/2,F+.006,z-d/2],[x-w/2,F+.006,z-d/2],{cut:.5});m.use(c,{r:.95,t,thin:1});m.quad([x-w/2+.1,F+.009,z+d/2-.1],[x+w/2-.1,F+.009,z+d/2-.1],[x+w/2-.1,F+.009,z-d/2+.1],[x-w/2+.1,F+.009,z-d/2+.1],{cut:.5})},
  // Houses with lit windows far away, as a ring around a roof
  skyline(m,{y=-26,near=34,far=120,n=40,seed=3,from=0,to=TAU,tall=34,g=.28,lit=['#ffcf8a','#ffe2b0','#c9dcff','#ffd0b8'],edge=['#ff4f8a','#5fe0d0','#ffc05a','#8f7bff']}={}){const r=random(seed);for(let i=0;i<n;i++){const a=mix(from,to,(i+r()*.6)/n),d=near+(far-near)*r(),w=8+r()*12,h=14+r()*tall;m.in(()=>{m.use(r.pick(lit),{t:'windows',g:g*(.5+r()),r:.5,w:5+r()*4});m.box(0,y,0,w,h,w*(.6+.5*r()),{skip:'-y',cut:300});if(r()<.3){m.use(r.pick(edge),{r:.6,g:2});m.box(0,y+h,0,w,.5,w*.6,{cut:400})}},Math.sin(a)*d,0,Math.cos(a)*d,0,a+r()*.5)}},
  railing(m,x0,z0,x1,z1,h=.95,c='#2b2f36'){const l=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(l/.9));m.use(c,{r:.5,m:.6});for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,i/n);m.rod([x,F,z],[x,F+h,z],.022,.022,{sides:6})}for(const q of [1,.66,.33])m.rod([x0,F+h*q,z0],[x1,F+h*q,z1],q===1?.028:.012,q===1?.028:.012,{sides:6})},
  ball(m,x,y,z,r,c,o={}){m.use(c,{r:.08,...o});m.ball(x,y,z,r,r,r,{sides:20})}
};

// A plane made of bricks, with its nose toward -x. s: its length
export function concorde(m,s=1,{white='#f2f3f1',blue='#1c3f8f',red='#c8202c'}={}){m.in(()=>{m.scale(s);const w=()=>m.use(white,{r:.28});w();m.in(()=>m.lathe([[0,-.5],[.006,-.47],[.016,-.42],[.026,-.34],[.029,-.25],[.029,.3],[.02,.42],[.004,.5],[0,.5]],{sides:14}),0,0,0,0,0,-Math.PI/2);
  const W=[[-.2,.03],[-.06,.075],[.08,.135],[.2,.22],[.28,.255],[.345,.25]];for(const q of [1,-1])for(let i=0;i<W.length-1;i++){const [a,b]=W[i],[c,d]=W[i+1],t=(x,z,y)=>[x,y-.016,z*q],l=[t(a,.01,.004),t(c,.01,.004),t(c,d,.001),t(a,b,.001)],u=[t(a,b,-.003),t(c,d,-.003),t(c,.01,-.006),t(a,.01,-.006)];if(q<0){l.reverse();u.reverse()}l.reverse();u.reverse();m.quad(...l);m.quad(...u)}
  m.quad([.24,.02,.004],[.47,.02,.004],[.47,.15,.002],[.4,.15,.002]);m.quad([.47,.02,-.004],[.24,.02,-.004],[.4,.15,-.002],[.47,.15,-.002]);m.use(blue,{r:.3});m.quad([.4,.06,.0052],[.47,.06,.0052],[.47,.11,.0042],[.423,.11,.0042]);m.quad([.47,.06,-.0052],[.4,.06,-.0052],[.423,.11,-.0042],[.47,.11,-.0042]);m.use(red,{r:.3});m.quad([.423,.112,.0045],[.47,.112,.0045],[.47,.147,.0035],[.447,.147,.0035]);m.quad([.47,.112,-.0045],[.423,.112,-.0045],[.447,.147,-.0035],[.47,.147,-.0035]);
  m.use('#8d9299',{r:.4,m:.4});for(const q of [-1,1]){m.box(.27,-.05,q*.11,.17,.03,.055,{bevel:.004});m.use('#1a1b1e',{r:.8});m.box(.357,-.046,q*.11,.006,.022,.045);m.use('#8d9299',{r:.4,m:.4})}m.use('#15181d',{r:.2});m.box(-.405,.012,0,.02,.009,.022);for(let i=0;i<24;i++)for(const q of [-1,1])m.box(-.3+i*.025,.009,q*.0275,.008,.005,.004);w();for(let i=0;i<26;i++)m.box(-.32+i*.026,.0275,0,.014,.006,.014)})}

// ── a whole map ──
// o: {id, size:[half x, half z, top], floor, wall, low, ceil: [color, surface, roughness, pattern size], holes:{n,s,e,w}, open: list of
// sides without a wall, fit(m): furniture, over(m): what hangs below the ceiling, …}. Everything else is passed on as it is.
export function make(o){
  const [X,Z,TOP]=o.size,keep=o.keep??1,S=o.signs,m3=(a,l)=>{const [c,t='plain',r=.8,w=1]=l;a.use(c,{t,r,w})},open=o.open||[],H=o.holes||{};
  const build=m=>{
    if(o.floor){m3(m,o.floor);floor(m,-X,X,-Z,Z,F,.3)}
    const side=(n,a,b)=>{const q=n==='e'||n==='w'?Z:X,holes=H[n]||[];if(open.includes(n))return;m.in(()=>{const y1=o.low?F+o.low[4]:F;if(o.low){m3(m,o.low);wall(m,-q,q,F,y1,holes,.46);if(o.rail){m.use(o.rail,{r:.5});m.box(0,y1-.02,.012,q*2,.06,.03,{skip:'-z-x+x'})}}m3(m,(o.walls&&o.walls[n])||o.wall);wall(m,-q,q,y1,TOP,holes,.5);if(o.skirt){m.use(o.skirt,{r:.7});if(!holes.some(h=>h[2]<=F+.02))m.box(0,F,.012,q*2,.1,.024,{skip:'-z-x+x-y'})}if(o.side)o.side(m,n)},a[0],0,a[1],0,b,0)};
    if(o.wall){side('n',[0,-Z],0);side('s',[0,Z],Math.PI);side('e',[X,0],-Math.PI/2);side('w',[-X,0],Math.PI/2)}
    o.fit&&o.fit(m);
  };
  const top=o.ceil||o.over?m=>{if(o.ceil){m3(m,o.ceil);ceiling(m,-X,X,-Z,Z,TOP,.7)}o.over&&o.over(m)}:null,L=o.look||{},fix=(q,d)=>q??d;
  const def={style:{},lamp:{kind:'glass',up:1.4},state:()=>({t:0}),...o,build,top,quick:true,
    look:{exposure:1.05,up:[.24,.24,.27],down:[.12,.11,.1],env:1,fog:[0,0,0,0],lamp:[1,.9,.74],box:[[-X,F,-Z],[X,TOP,Z]],walls:[[-X+keep*.45,F+.22,-Z+keep*.45],[X-keep*.45,fix(L.roof,o.ceil?TOP-.3:TOP+2),Z-keep*.45],[-X+keep,-Z+keep,X-keep,Z-keep]],...L},
    signSize:S?S.size:undefined,signs:S?g=>S.paint(g):undefined,sound:o.sound||{hum:[['lowpass',140,.6,.07]],now:[]}};
  delete def.fit;delete def.over;if(!S)delete def.signs;return def;
}
// Skies for the graphics card. Put together with: sky:SKY.night+'vec3 sky(vec3 d){return night(d,vec3(…),vec3(…));}'
export const SKY={
  night:`vec3 night(vec3 d,vec3 low,vec3 high){float h=max(0.,d.y);vec3 c=mix(low,high,pow(h,.45));vec2 q=d.xz/(abs(d.y)+.25)*26.;vec2 i=floor(q);float s=hash(i),r=length(fract(q)-.5-.3*vec2(hash(i+3.)-.5,hash(i+7.)-.5));c+=vec3(.9,.95,1.)*smoothstep(.16,.0,r)*step(.93,s)*smoothstep(.04,.3,d.y)*(.4+.6*hash(i+1.));float m=clouds(d.xz/(h+.3)*1.3+Eye.w*.004);return c+low*.5*smoothstep(.45,.8,m)*smoothstep(0.,.3,h);}
`,
  day:`vec3 day(vec3 d,vec3 low,vec3 high,vec3 sun,vec3 sc){float h=max(0.,d.y);vec3 c=mix(low,high,pow(h,.55));float s=max(0.,dot(d,normalize(sun)));c+=sc*(pow(s,900.)*9.+pow(s,26.)*.35+pow(s,5.)*.12);float m=clouds(d.xz/(h+.22)*1.1+Eye.w*.006);return mix(c,sc*.55+high*.5,smoothstep(.5,.78,m)*smoothstep(.02,.28,h)*.75);}
`,
  dark:`vec3 sky(vec3 d){return vec3(.004,.005,.008);}`
};
