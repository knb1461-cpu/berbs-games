// Furniture and small things that more than one room uses. m is a Mesh, F the height of the floor. Everything is built around its
// own middle on the floor and then put in place with m.in(…, x, F, z, 0, turn, 0).
import {TAU,mix,random} from './math.js';
import {circle} from './mesh.js';

export const F=-.79;
const BRASS='#c9993f',STEEL='#aab2ba';
export const brass=(m,o={})=>m.use(BRASS,{r:.3,m:1,...o}),steel=(m,o={})=>m.use(STEEL,{r:.32,m:1,...o}),black=(m,o={})=>m.use('#15161a',{r:.6,...o});
export const at=(m,x,z,ry,fn,y=F)=>m.in(fn,x,y,z,0,ry,0);

// ── walls and floors ──
// A flat piece of wall in the plane z=0 facing +z, from x0 to x1, y0 to y1, with rectangular holes [[x0,x1,y0,y1],…]
export function wall(m,x0,x1,y0,y1,holes=[],cut=.42){
  const xs=[...new Set([x0,x1,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),ys=[...new Set([y0,y1,...holes.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<ys.length;j++){const cx=(xs[i]+xs[i+1])/2,cy=(ys[j]+ys[j+1])/2;if(cx<x0||cx>x1||cy<y0||cy>y1||holes.some(h=>cx>h[0]&&cx<h[1]&&cy>h[2]&&cy<h[3]))continue;m.quad([xs[i],ys[j],0],[xs[i+1],ys[j],0],[xs[i+1],ys[j+1],0],[xs[i],ys[j+1],0],{cut,uv:null})}
}
// The inside faces of a hole in a wall of the depth d (towards −z)
export function reveal(m,x0,x1,y0,y1,d){m.quad([x0,y0,0],[x0,y0,-d],[x0,y1,-d],[x0,y1,0]);m.quad([x1,y0,-d],[x1,y0,0],[x1,y1,0],[x1,y1,-d]);m.quad([x0,y0,0],[x1,y0,0],[x1,y0,-d],[x0,y0,-d]);m.quad([x0,y1,-d],[x1,y1,-d],[x1,y1,0],[x0,y1,0])}
// Window bars in the plane z=0
export function bars(m,x0,x1,y0,y1,nx,ny,t=.035,d=.05,frame=.06){
  m.box((x0+x1)/2,y0,0,x1-x0,frame,d);m.box((x0+x1)/2,y1-frame,0,x1-x0,frame,d);m.box(x0+frame/2,y0+frame,0,frame,y1-y0-frame*2,d);m.box(x1-frame/2,y0+frame,0,frame,y1-y0-frame*2,d);
  for(let i=1;i<nx;i++)m.box(mix(x0,x1,i/nx),y0+frame,0,t,y1-y0-frame*2,d*.7,{skip:'+y-y'});for(let j=1;j<ny;j++)m.box((x0+x1)/2,mix(y0,y1,j/ny)-t/2,0,x1-x0-frame*2,t,d*.7,{skip:'+x-x'});
}
export const floor=(m,x0,x1,z0,z1,y=F,cut=.24)=>m.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],{cut});
export const ceiling=(m,x0,x1,z0,z1,y,cut=.6)=>m.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],{cut});

// ── furniture ──
export function stool(m,x,z,{h=.74,seat='#7a1f22',r=.17,leg=brass,ry=0,y=F}={}){at(m,x,z,ry,()=>{leg(m);m.lathe([[.19,0],[.2,.008],[.19,.02],[.03,.034],[.022,.06],[.022,h-.06]],{sides:16});m.ring(0,.24,0,.135,.009,{sides:16,tube:5});for(let i=0;i<3;i++){const a=i/3*TAU;m.rod([Math.cos(a)*.02,.24,Math.sin(a)*.02],[Math.cos(a)*.135,.24,Math.sin(a)*.135],.006,.006,{sides:5,caps:false})}m.lathe([[r*.8,h-.06],[r+.006,h-.045],[r+.006,h-.02]],{sides:18});m.use(seat,{r:.42,t:'leather'});m.lathe([[r,h-.03],[r+.012,h],[r-.01,h+.028],[r*.5,h+.036],[0,h+.034]],{sides:18})},y)}
export function chair(m,x,z,ry,{wood='#4a2c1a',seat='#7a1f22'}={}){at(m,x,z,ry,()=>{m.use(wood,{t:'wood',r:.45});for(const sx of [-1,1]){m.rod([sx*.18,0,.18],[sx*.165,.44,.165],.014,.019,{sides:7});m.rod([sx*.19,0,-.2],[sx*.165,.46,-.165],.014,.019,{sides:7});m.rod([sx*.165,.46,-.165],[sx*.15,.86,-.235],.018,.013,{sides:7})}m.box(0,.41,0,.38,.045,.38,{bevel:.012});m.in(()=>{m.box(0,.74,0,.31,.1,.018,{bevel:.006});m.box(0,.62,0,.3,.04,.014,{bevel:.004})},0,0,-.21,-.12);m.use(seat,{r:.45,t:'leather'});m.box(0,.455,0,.36,.04,.36,{bevel:.018})})}
export function roundTable(m,x,z,{r=.34,h=.72,top='#5a341e',leg=black,surface='wood'}={}){at(m,x,z,0,()=>{leg(m);m.lathe([[.2,0],[.2,.012],[.05,.03],[.026,.06],[.026,h-.05],[.09,h-.03]],{sides:14});m.use(top,{t:surface,r:.3});m.lathe([[0,h-.032],[r-.01,h-.032],[r,h-.022],[r,h-.008],[r-.008,h],[0,h]],{sides:26})})}
// A long upholstered bench along x, back against z=0, looking towards +z
export function booth(m,x,z,ry,w,{seat='#7a1f22',base='#2a1a10',h=.95,depth=.55}={}){at(m,x,z,ry,()=>{m.use(base,{t:'wood',r:.45});m.box(0,0,depth/2,w,.3,depth-.06,{skip:'-y-z'});m.box(0,0,.05,w+.06,h+.05,.05,{bevel:.012});m.use(seat,{r:.42,t:'leather'});const n=Math.max(2,Math.round(w/.55));for(let i=0;i<n;i++){const c=(i+.5)/n*w-w/2,k=w/n;m.box(c,.3,depth/2+.03,k-.008,.15,depth-.04,{bevel:.035});m.in(()=>m.box(0,0,0,k-.008,h-.5,.11,{bevel:.035}),c,.47,.125,-.09)}m.use(base,{t:'wood',r:.35});m.box(0,h,.07,w+.06,.035,.1,{bevel:.008})})}
export function plant(m,x,z,{h=1.1,pot='#7d4630',leaf='#2f6a3a',n=13,seed=1,y=F}={}){at(m,x,z,0,()=>{const rnd=random(seed);m.use(pot,{r:.8});m.lathe([[0,.001],[.13,0],[.17,.25],[.18,.27],[.165,.28],[.15,.26],[0,.24]],{sides:16});for(let i=0;i<n;i++){const a=i*2.4+rnd()*.5,l=h*(.55+.45*rnd()),lean=.25+rnd()*.75,wide=.05+.05*rnd();m.use(leaf,{r:.55});m.sheet((u,v)=>{const s=v,r=lean*l*s*s*.75,y=.26+l*Math.sin(s*1.45)*.72+(1-s)*0,w=wide*Math.sin(Math.PI*Math.min(1,s*.92+.06))*(u-.5)*2,c=Math.cos(a),e=Math.sin(a);return [c*r-e*w,y-Math.abs(u-.5)*wide*.5,e*r+c*w]},2,5,{both:true})}},y)}
// Bottles: turned glass in one color. Cheap enough to stand in rows.
const SHAPES=[[[0,0],[.037,.002],[.038,.02],[.038,.17],[.03,.2],[.013,.225],[.012,.29],[.015,.292],[.015,.305],[0,.306]],[[0,0],[.043,.002],[.045,.02],[.045,.13],[.04,.155],[.016,.18],[.014,.24],[.018,.245],[.018,.262],[0,.264]],[[0,0],[.032,.001],[.033,.03],[.033,.19],[.024,.225],[.011,.26],[.011,.32],[.014,.325],[0,.334]]];
export function bottle(m,x,y,z,kind,color,label='#e9dcc0'){m.in(()=>{m.use(color,{r:.12});m.lathe(SHAPES[kind%3],{sides:8});if(label){const r=[.0385,.0455,.0335][kind%3];m.use(label,{r:.7});m.lathe([[r,.06],[r,.125]],{sides:8})}},x,y,z)}
export function bottles(m,x0,x1,y,z,seed=1,step=.092){const r=random(seed),C=['#5b2a10','#7a4a12','#23451f','#1a3550','#8a2a1c','#c9b27a','#3a1d10','#9aa7ad'],L=['#e9dcc0','#d9b36a','#b8473a','#f3efe2',null];for(let x=x0;x<=x1;x+=step)if(r()>.1)bottle(m,x+(r()-.5)*.02,y,z+(r()-.5)*.03,r.int(3),r.pick(C),r.pick(L))}
export function glass(m,x,y,z,{r=.036,h=.1,fill='#b9741c'}={}){m.in(()=>{m.use('#c8d4d6',{r:.08});m.lathe([[0,.001],[r*.86,0],[r,h],[r-.003,h],[r*.84,.008]],{sides:10});if(fill){m.use(fill,{r:.1,g:.12});m.lathe([[0,h*.62],[r*.93,h*.62]].reverse(),{sides:10})}},x,y,z)}
// A frame on a wall at z=0, looking towards +z. uv: a place on the sign sheet
export function framed(m,x,y,w,h,uv,{frame=null,t=.03,d=.03}={}){(frame||(()=>m.use('#2a1a10',{t:'wood',r:.4})))(m);m.box(x,y-h/2-t,d/2,w+t*2,t,d);m.box(x,y+h/2,d/2,w+t*2,t,d);m.box(x-w/2-t/2,y-h/2,d/2,t,h,d);m.box(x+w/2+t/2,y-h/2,d/2,t,h,d);m.use('#ffffff',{t:'sign',r:.5});m.quad([x-w/2,y-h/2,d*.4],[x+w/2,y-h/2,d*.4],[x+w/2,y+h/2,d*.4],[x-w/2,y+h/2,d*.4],{uv,cut:.6})}
export const poster=(m,x,y,w,h,uv,o={})=>{m.use('#ffffff',{t:'sign',r:.6,...o});m.quad([x-w/2,y-h/2,.004],[x+w/2,y-h/2,.004],[x+w/2,y+h/2,.004],[x-w/2,y+h/2,.004],{uv,cut:.8})};
// A rack with cues on a wall at z=0
export function cueRack(m,x,y,n=6,{wood='#3b2114'}={}){m.use(wood,{t:'wood',r:.4});const w=n*.11+.12;m.box(x,y-.62,.05,w,.05,.1,{bevel:.008});m.box(x,y+.34,.03,w,.06,.05,{bevel:.008});m.box(x,y-.6,.008,w-.06,1,.012);const C=['#c98f4e','#5b1f1a','#1d2126','#2f74b8','#101a3a','#7d4a1c','#1c6b4c'];for(let i=0;i<n;i++){const X=x-w/2+.115+i*.11;m.use(C[i%7],{r:.25});m.rod([X,y-.57,.06],[X,y+.1,.055],.0148,.0115,{sides:7,caps:false});m.use('#ead2a2',{r:.3});m.rod([X,y+.1,.055],[X,y+.86,.05],.0112,.0066,{sides:7});m.use('#3d6f93',{r:.9});m.rod([X,y+.86,.05],[X,y+.868,.05],.0064,.0056,{sides:6})}}
// A lamp that hangs down: shade, bulb, cord up to the ceiling
export function pendant(m,x,y,z,{r=.16,shade='#1f5a43',inside='#efe0c0',up=1,g=3,bulb='#ffdfae',cord='#101010'}={}){m.in(()=>{m.use(cord,{r:.8});m.rod([0,.16,0],[0,up,0],.004,.004,{sides:5,caps:false});brass(m);m.lathe([[.018,.12],[.03,.125],[.03,.165],[.012,.175]],{sides:10});m.use(shade,{r:.3});m.lathe([[r,0],[r*.94,.05],[r*.55,.115],[.03,.135]],{sides:18});m.use(inside,{r:.7,g:.55});m.lathe([[.03,.13],[r*.53,.11],[r*.92,.048],[r*.985,.001]],{sides:18});m.use(bulb,{r:.9,g});m.ball(0,.045,0,.034,.038,.034,{sides:10})},x,y,z)}
export function sconce(m,x,y,{g=2.2,color='#ffd49a'}={}){m.in(()=>{brass(m);m.lathe([[0,0],[.05,0],[.05,.008],[0,.012]].map(([r,h])=>[r,h]),{sides:12});m.rod([0,.01,0],[0,.075,0],.007,.007,{sides:6});m.in(()=>{m.use(color,{r:.8,g});m.lathe([[.042,-.09],[.058,.09]],{sides:14});m.use(color,{r:.8,g});m.lathe([[.057,.09],[.041,-.09]],{sides:14});brass(m);m.ring(0,-.09,0,.043,.004,{sides:14,tube:5});m.ring(0,.09,0,.059,.004,{sides:14,tube:5})},0,.095,0,-Math.PI/2)},x,y,0,Math.PI/2)}
export function radiator(m,x,z,ry,w=1.1,color='#8d8574',h=.5){at(m,x,z,ry,()=>{m.use(color,{r:.5,m:.2});const n=Math.round(w/.07);for(let i=0;i<n;i++)m.box((i+.5)/n*w-w/2,.09,.08,.045,h,.12,{bevel:.018});m.rod([-w/2,.14,.08],[w/2,.14,.08],.018,.018,{sides:7});for(const s of [-1,1])m.box(s*(w/2-.06),0,.08,.03,.1,.09)})}
// Neon letters or shapes: tubes in front of a wall at z=0
export function neon(m,lines,color,{x=0,y=0,z=.04,r=.0085,g=3.2,f=0}={}){m.use(color,{r:.5,g,f});for(const l of lines)m.tube(l.map(([a,b])=>[x+a,y+b,z]),r,{sides:6})}
export const arcLine=(x,y,r,a0,a1,n=12,ry=r)=>Array.from({length:n+1},(_,i)=>{const a=mix(a0,a1,i/n);return [x+Math.cos(a)*r,y+Math.sin(a)*ry]});
export function crate(m,x,z,ry,s=.42,color='#8a6238',y=F){at(m,x,z,ry,()=>{m.use(color,{t:'wood',r:.8});for(let i=0;i<4;i++)for(const [a,b] of [[0,1],[0,-1]])m.box(0,.02+i*s/4,b*s/2,s,s/4-.02,.018);for(let i=0;i<4;i++)for(const b of [-1,1])m.box(b*s/2,.02+i*s/4,0,.018,s/4-.02,s);m.box(0,.02,0,s-.03,.015,s-.03)},y)}
export function book(m,x,y,z,w,h,d,color,ry=0){m.in(()=>{m.use(color,{r:.6});m.box(0,0,0,w,h,d,{bevel:.003});m.use('#e9e1cc',{r:.9});m.box(.004,.004,0,w-.002,h-.008,d-.006)},x,y,z,0,ry,0)}
// Someone at a distance: enough of a person to be believed behind a window. c: coat, cap: a hat color or null
export function person(m,x,y,z,ry,{coat='#26334d',skin='#b98863',cap=null,sit=false,arm=.5}={}){m.in(()=>{const h=sit?-.42:0;m.use(coat,{r:.9});if(!sit){for(const s of [-1,1])m.rod([s*.085,0,0],[s*.09,.82,0],.055,.075,{sides:7})}else for(const s of [-1,1]){m.rod([s*.09,.44,0],[s*.1,.46,.4],.075,.06,{sides:7});m.rod([s*.1,.46,.4],[s*.1,.04,.42],.055,.045,{sides:7})}
  m.lathe([[.13,.8+h],[.16,1+h],[.19,1.28+h],[.17,1.4+h],[.07,1.46+h],[0,1.47+h]],{sides:12,wave:a=>.78+.22*Math.abs(Math.cos(a))});for(const s of [-1,1]){m.rod([s*.19,1.38+h,0],[s*.23,1.1+h,.04+.1*arm],.05,.045,{sides:7});m.rod([s*.23,1.1+h,.04+.1*arm],[s*.17,1.0+h+.18*arm,.3],.042,.034,{sides:7})}
  m.use(skin,{r:.75});m.rod([0,1.44+h,0],[0,1.52+h,.01],.045,.045,{sides:7});m.ball(0,1.62+h,.015,.088,.112,.1,{sides:12});for(const s of [-1,1])m.ball(s*.17,1.0+h+.18*arm,.32,.035,.035,.045,{sides:7});if(cap){m.use(cap,{r:.7});m.lathe([[.1,1.665+h],[.11,1.72+h],[.1,1.745+h],[0,1.75+h]],{sides:12});m.box(0,1.665+h,.1,.13,.012,.1)}else{m.use('#2a1c14',{r:.9});m.ball(0,1.65+h,-.012,.094,.1,.1,{sides:10,from:.45})}},x,y,z,0,ry,0)}
// ── cars, wheels, houses, trees ──
export const tire=(m,r=.32,w=.2)=>{const i=r*.6;m.use('#1a1b1d',{r:.86});m.lathe([[i,.01],[r*.9,0],[r*.985,w*.12]],{sides:22});m.lathe([[r*.985,w*.88],[r*.9,w],[i,w-.01],[i,.01]],{sides:22});m.use('#141517',{r:.95,t:'ribs',w:.3});m.lathe([[r*.985,w*.12],[r,w*.2],[r,w*.8],[r*.985,w*.88]],{sides:22})};
export const wheel=(m,r=.32,w=.2,rim='#b9c0c6',spokes=5)=>{tire(m,r,w);const i=r*.62;m.use(rim,{r:.3,m:.9});m.lathe([[i,w*.98],[i*.93,w*.96],[i*.9,w*.6]],{sides:20});m.lathe([[0,w*.86],[i*.3,w*.84],[i*.3,w*.6]].reverse().map(([a,b])=>[a,b]),{sides:12});for(let k=0;k<spokes;k++)m.in(()=>m.box(i*.6,w*.66,0,i*.66,w*.14,i*.24,{bevel:.006}),0,0,0,0,k/spokes*TAU,0);m.use('#24272b',{r:.7});m.lathe([[0,w*.5],[i*.92,w*.5]].reverse(),{sides:16})};
// A small car for traffic: along x, front towards +x, wheels at y=0
export function car(m,color,{glass='#20262e',lights=true}={}){
  const side=[[-2,.3],[-1.98,.62],[-1.86,.74],[-1.1,.8],[-.72,1.22],[.42,1.24],[.98,.82],[1.8,.72],[1.98,.56],[2,.3]],n=side.length;m.use(color,{r:.32,m:.2});for(const s of [-1,1]){const at0=m.count;m.vert(0,.55,s*.8,0,0,s);for(const [x,y] of side)m.vert(x,y,s*(y>.8?.8-(y-.8)*.42:.8),0,.15,s);for(let i=0;i<n-1;i++)s>0?m.face(at0,at0+2+i,at0+1+i):m.face(at0,at0+1+i,at0+2+i)}
  for(let i=0;i<n-1;i++){const [x1,y1]=side[i],[x2,y2]=side[i+1],w=y=>y>.8?.8-(y-.8)*.42:.8;m.use(i===3||i===5?glass:color,{r:i===3||i===5?.08:.32,m:.2});m.quad([x1,y1,w(y1)],[x2,y2,w(y2)],[x2,y2,-w(y2)],[x1,y1,-w(y1)],{cut:3})}
  m.use(glass,{r:.08});for(const s of [-1,1])for(const [a,b] of [[-.92,-.18],[-.1,.7]]){const p=(x,y)=>[x,y,s*(.808-(y-.8)*.42)],q=[p(a,.84),p(b,.84),p(Math.min(b,.42),1.17),p(Math.max(a,-.68),1.17)];s>0?m.quad(...q,{cut:3}):m.quad(q[1],q[0],q[3],q[2],{cut:3})}
  for(const x of [-1.24,1.24])for(const s of [-1,1])m.in(()=>wheel(m,.31,.2,'#9aa2a8'),x,.31,s*.64,s*Math.PI/2);
  if(lights){m.use('#fff0c8',{r:.6,g:3.6});for(const s of [-1,1])m.box(1.97,.52,s*.58,.05,.13,.24);m.use('#ff3a26',{r:.6,g:2.4});for(const s of [-1,1])m.box(-1.98,.56,s*.58,.05,.12,.26)}
}
export function house(m,x,z,ry,{w=8,d=6,h=3,wall:c='#b9a58c',roof='#4a3230',lit=[1,1,0,1],door='#5b2a22',y=F}={}){at(m,x,z,ry,()=>{
  m.use(c,{r:.9});m.box(0,0,0,w,h,d,{skip:'-y',cut:3});m.use(roof,{r:.85,t:'planks'});const o=.35,t=h+d*.36;m.quad([-w/2-o,h-.12,d/2+o],[w/2+o,h-.12,d/2+o],[w/2+o,t,0],[-w/2-o,t,0],{cut:3});m.quad([w/2+o,h-.12,-d/2-o],[-w/2-o,h-.12,-d/2-o],[-w/2-o,t,0],[w/2+o,t,0],{cut:3});m.use(c,{r:.9});for(const s of [-1,1]){const k=m.count;m.vert(s*w/2,h,-s*-d/2,s,0,0);m.vert(s*w/2,h,-s*d/2,s,0,0);m.vert(s*w/2,t-.1,0,s,0,0);m.face(k,k+1,k+2)}
  m.use('#7d4b3a',{t:'brick',r:.9});m.box(w*.28,h,-.6,.7,d*.36+.7,.6,{cut:3});m.use(door,{r:.6});m.box(-w*.06,0,d/2,.95,2.1,.06,{cut:3});m.use('#d8cbb4',{r:.8});for(let i=0;i<4;i++){const X=[-w*.38,-w*.22,w*.16,w*.35][i];m.use('#e6dccb',{r:.7});m.box(X,.95,d/2,1.16,1.2,.05,{cut:3});m.use(lit[i]?'#ffc067':'#39424f',{r:.4,g:lit[i]?1.5:0});m.quad([X-.48,1.03,d/2+.04],[X+.48,1.03,d/2+.04],[X+.48,2.07,d/2+.04],[X-.48,2.07,d/2+.04],{cut:3});m.use('#e6dccb',{r:.7});m.box(X,1.53,d/2+.04,.96,.04,.02,{cut:3});m.box(X,1.03,d/2+.04,.04,1.04,.02,{cut:3})}
  m.use('#ffd9a0',{r:.8,g:3});m.ball(-w*.06+.75,1.95,d/2+.1,.09,.12,.09,{sides:8})},y)}
export function tree(m,x,z,h=4,{leaf='#3d5a34',trunk='#4a3626',seed=1,y=F}={}){const r=random(seed);at(m,x,z,seed,()=>{m.use(trunk,{r:.95});m.rod([0,0,0],[.05,h*.5,0],h*.035,h*.02,{sides:7,caps:false});for(let i=0;i<5;i++){m.use(leaf,{r:.95});const a=i*1.3+r(),k=h*(.16+.1*r());m.ball(Math.cos(a)*h*.14,h*(.52+.1*i),Math.sin(a)*h*.14,k*1.15,k,k*1.1,{sides:9,rows:6})}},y)}
export {circle};
