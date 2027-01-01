POOL24Z.add('chaos/mayhem',(def,$)=>{'use strict';
def('chaos/manager.js',()=>{
const {EVENTS,RATE,BACK,event}=$('chaos/config.js');
const {random,clamp}=$('math.js');
const inMap=(e,room)=>!e.maps||e.maps.includes(room)||(e.maps.includes('BACK')&&BACK.includes(room));
const step=(list,v)=>{let a=list[0];for(const b of list){if(v<=b[0]+1e-9)return v<=a[0]?a[1]:b[1];a=b}return a[1]};
class ChaosEventManager{
constructor(host,{seed=1,events=EVENTS}={}){this.host=host;this.events=events;this.rnd=random(seed);this.active=[];this.rest={};this.count={};this.stage=1;this.clock=0;this.next=RATE.first;this.plan=[];this.total=0}
get level(){return clamp(this.host.level(),0,2)}
get top(){const l=this.level;return l<=0?0:l<.5?2:l<1?3:5}
progress({down=0,shots=0,eight=false}){const l=this.level,k=down+shots*.25+(l>1?2*(l-1):0);this.stage=Math.min(Math.max(1,this.top),eight?5:k>=8.5?4:k>=4.5?3:k>=1.5?2:1);return this.stage}
get most(){return step(RATE.most,this.level)}
get work(){return RATE.work[this.host.quality()]??7}
get busy(){return this.active.length}
get used(){return this.active.reduce((s,a)=>s+a.def.cost,0)}
has(id){return this.active.some(a=>a.def.id===id)}
get(id){return this.active.find(a=>a.def.id===id)}
refuse(def,{forced=false}={}){
if(!def)return 'unknown';if(!this.host.on()&&!forced)return 'off';if(!inMap(def,this.host.room))return 'map';if(this.has(def.id))return 'running';
if(def.people&&!this.host.people())return 'people';if(def.horror&&!this.host.horror())return 'horror';
for(const a of this.active){if(a.def.tags.some(t=>def.tags.includes(t)))return 'tag '+a.def.id;if(a.def.not.includes(def.id)||def.not.includes(a.def.id))return 'not with '+a.def.id}
if(forced)return '';
if(def.stage>this.stage)return 'stage';if((this.rest[def.id]||0)>this.clock)return 'rest';if(this.active.length>=this.most)return 'full';if(this.active.length&&this.used+def.cost>this.work)return 'work';return '';
}
weight(def){const l=def.likely&&def.likely[this.host.room]||1;return def.w*l*(this.count[def.id]?1/(1+this.count[def.id]):1.6)}
draw(kind){const l=this.events.filter(e=>e.kind===kind&&e.w>0&&!this.refuse(e));let sum=l.reduce((s,e)=>s+this.weight(e),0)*this.rnd();for(const e of l){sum-=this.weight(e);if(sum<=0)return e}return l[l.length-1]||null}
hold(){const k=this.level*RATE.hold*(.7+.3*this.stage);return this.level>0&&this.rnd()<Math.min(.7,k)?this.draw('hold'):null}
shot(){const k=this.level*RATE.shot*(.6+.4*this.stage);return this.level>0&&this.rnd()<Math.min(.75,k)?this.draw('shot'):null}
guests(){
const l=this.level,room=this.host.room;this.plan=[];if(l<=0)return this.plan;let turn=0;
for(const e of this.events)if(e.chance&&inMap(e,room)){const p=((e.at&&e.at[room])??e.chance)*(l>1?l:l<1?Math.max(.3,l):1),hit=this.rnd()<p;if(hit)this.plan.push({id:e.id,turn:turn=turn||2+Math.floor(this.rnd()*7)})}
return this.plan;
}
due(turn){const l=this.plan.filter(p=>turn>=p.turn);if(!l.length)return [];this.plan=this.plan.filter(p=>!l.includes(p));const out=[];for(const p of l){const d=event(p.id),no=this.refuse(d);if(!no||no==='full'||no==='work'||no==='stage')out.push(p.id);else if(no!=='people'&&no!=='horror'&&no!=='off'&&no!=='map')this.plan.push({...p,turn:turn+1})}return out}
start(id,how={}){
const def=typeof id==='string'?this.events.find(e=>e.id===id):id,no=this.refuse(def,{forced:true,...how});if(no)return null;
const run={def,t:0,time:def.time*(how.long||1),how,ending:false};let made;
try{made=this.host.make(def,run)}catch(e){this.host.broke&&this.host.broke(def,e);return null}
if(!made)return null;run.it=made;if(made.time)run.time=made.time;this.active.push(run);this.total++;this.count[def.id]=(this.count[def.id]||0)+1;this.rest[def.id]=this.clock+run.time+def.cool/Math.max(.5,this.level||1);this.host.started&&this.host.started(run);return run;
}
end(run,why='time'){
const i=this.active.indexOf(run);if(i<0)return;this.active.splice(i,1);run.ending=true;run.why=why;try{run.it.end&&run.it.end(why)}catch(e){this.host.broke&&this.host.broke(run.def,e)}this.host.ended&&this.host.ended(run);
}
stop(id){const r=this.get(id);if(r)this.end(r,'stopped')}
clear(why='cleared'){for(const r of this.active.slice())this.end(r,why)}
step(dt,{quietly=false}={}){
this.clock+=dt;
for(const r of this.active.slice()){r.t+=dt;let more=true;try{more=r.it.step?r.it.step(dt,r.t,clamp(r.t/r.time,0,1))!==false:true}catch(e){this.host.broke&&this.host.broke(r.def,e);this.end(r,'broke');continue}if(!more||r.t>=r.time)this.end(r)}
if(quietly||!this.host.on()||this.level<=0)return;
this.next-=dt;if(this.next<=0){const e=this.draw('any');if(e)this.start(e,{forced:false});this.next=this.pause()*(e?1:.35)}
}
pause(){const s=RATE.quiet/(this.level*(.7+.3*this.stage));return s*(.55+this.rnd()*.9)}
}
return {ChaosEventManager}});
def('chaos/stuff.js',()=>{
const {Many,figure,small,skeleton,coat}=$('crowd.js');
const {K}=$('roomkit.js');
const {Texture}=$('gl.js');
const {Mesh}=$('mesh.js');
const {Q,TAU}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const FL=-.79;
const taper=(m,[x0,z0,z1],y0,[x1,z2,z3],y1,top=true)=>{const a=[-x0,y0,z0],b=[x0,y0,z0],c=[x0,y0,z1],d=[-x0,y0,z1],A=[-x1,y1,z2],B=[x1,y1,z2],C=[x1,y1,z3],D=[-x1,y1,z3];m.quad(d,c,C,D);m.quad(b,a,A,B);m.quad(c,b,B,C);m.quad(a,d,D,A);if(top)m.quad(D,C,B,A)};
const jag=a=>.8+.14*Math.sin(a*5+1)+.09*Math.sin(a*9+2)+.06*Math.sin(a*17);
const S={
car(m){
m.use('#ffffff',{r:.22,m:.1});taper(m,[.84,-2,2],.3,[.86,-2.02,1.98],.62,false);taper(m,[.86,-2.02,1.98],.62,[.76,-1.9,1.72],.82);m.use('#101418',{r:.08,m:.2});taper(m,[.75,-1.5,.95],.82,[.58,-1.05,.2],1.3,false);m.use('#ffffff',{r:.22,m:.1});taper(m,[.6,-1.1,.24],1.3,[.55,-1,.14],1.35);for(const s of [-1,1]){m.rod([s*.755,.82,.97],[s*.585,1.31,.2],.03,.03,{sides:5});m.rod([s*.755,.82,-1.5],[s*.585,1.31,-1.06],.04,.04,{sides:5});m.rod([s*.755,.82,-.25],[s*.59,1.31,-.3],.03,.03,{sides:5})}
m.use('#1b1d21',{r:.6});m.box(0,.24,0,1.62,.12,3.9);m.box(0,.34,2,1.5,.16,.08,{bevel:.02});m.box(0,.34,-2.02,1.5,.16,.08,{bevel:.02});m.use('#fff6d8',{r:.2,g:2.4});for(const s of [-1,1])m.box(s*.62,.56,1.985,.3,.12,.04,{bevel:.02});m.use('#ff2a20',{r:.3,g:1.6});for(const s of [-1,1])m.box(s*.62,.56,-2.01,.3,.1,.04,{bevel:.02});
for(const [x,z] of [[-.78,1.25],[.78,1.25],[-.78,-1.3],[.78,-1.3]])m.in(()=>{m.use('#141416',{r:.85});m.lathe([[0,-.11],[.3,-.11],[.33,-.07],[.33,.07],[.3,.11],[0,.11]],{sides:16});m.use('#c8ccd0',{r:.25,m:.9});m.lathe([[.19,.1],[.18,.118],[0,.122]],{sides:10});m.lathe([[0,-.122],[.18,-.118],[.19,-.1]],{sides:10})},x,.33,z,0,0,Math.PI/2);
},
crate(m){m.use('#b98a52',{r:.8,t:'planks'});m.box(0,0,0,.5,.5,.5,{bevel:.01});m.use('#8f6637',{r:.8,t:'wood'});for(const s of [-1,1]){m.box(0,.0,s*.255,.5,.07,.02);m.box(0,.43,s*.255,.5,.07,.02);m.box(s*.255,0,0,.02,.07,.5);m.box(s*.255,.43,0,.02,.07,.5)}},
chair(m){m.use('#ffffff',{r:.6});m.box(0,.43,0,.42,.05,.42,{bevel:.015});m.box(0,.55,-.19,.4,.4,.035,{bevel:.012});m.use('#2c2e33',{r:.4,m:.6});for(const [x,z] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])m.rod([x,0,z],[x,z<0?.9:.44,z],.016,.016,{sides:6})},
sofa(m){K.sofa(m,0,0,0,1.8,'#ffffff',{y:0})},
cart(m){K.cart(m,0,0,0,{y:0,c:'#e2e8ee'})},
brick(m){m.use('#a8452f',{r:.95,t:'concrete'});m.box(0,-.035,0,.2,.07,.1,{bevel:.006})},
ball(m){m.use('#ffffff',{r:.1});m.ball(0,0,0,1,1,1,{sides:10,rows:7})},
round(m){m.use('#ffffff',{r:.18});m.ball(0,0,0,1,1,1,{sides:28,rows:18})},
beach(m){const C=['#ff4f6d','#ffffff','#39b6ff','#ffffff','#ffd23e','#ffffff'];C.forEach((c,i)=>{m.use(c,{r:.35});m.sheet((u,v)=>{const a=(i+u)/6*TAU,b=(v-.5)*Math.PI;return [Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]},5,16)})},
basket(m){m.use('#e0702a',{r:.8,t:'leather'});m.ball(0,0,0,1,1,1,{sides:22,rows:14});m.use('#1c1410',{r:.8});for(const [rx,rz] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]])m.ring(0,0,0,1,.022,{sides:26,tube:4,rx,rz})},
bill(m){m.use('#8fd18a',{r:.9});m.box(0,-.002,0,.15,.004,.066);m.use('#e9ffe2',{r:.9});m.ball(0,.0015,0,.02,.002,.02,{sides:8,rows:3})},
cone(m){m.use('#d99b4e',{r:.8});m.lathe([[0,0],[.045,.14],[.05,.145]],{sides:9});m.use('#ffffff',{r:.45});m.lathe([[.052,.14],[.062,.165],[.05,.195],[.05,.2],[.034,.228],[.033,.232],[.014,.26],[0,.275]],{sides:11,wave:a=>1+.05*Math.sin(a*5)})},
blob(m){m.use('#ffffff',{r:.4});m.ball(0,0,0,1,.8,1,{sides:9,rows:6})},
cup(m){m.use('#ffffff',{r:.6});m.lathe([[0,0],[.16,0],[.235,.52],[.24,.52],[.25,.54],[.235,.55]],{sides:26});m.use('#d2232a',{r:.55});m.lathe([[.187,.16],[.214,.35],[.212,.36]],{sides:26});m.use('#1f57a8',{r:.55});m.lathe([[.181,.11],[.1885,.16]],{sides:26});m.use('#fff6e6',{r:.5});m.lathe([[.235,.52],[.2,.6],[.16,.63],[.15,.68],[.08,.71],[.06,.76],[0,.8]],{sides:22,wave:a=>1+.05*Math.sin(a*4)});m.use('#e03c42',{r:.5});m.rod([.07,.6,.04],[.17,.98,.1],.014,.014,{sides:7});m.ball(.18,1,.105,.035,.05,.012,{sides:8});m.use('#3a2418',{r:.7});for(let i=0;i<9;i++)m.box(Math.cos(i*2.4)*.12,.645+(i%3)*.02,Math.sin(i*2.4)*.12,.035,.02,.03,{bevel:.004})},
cube(m){m.use('#2f6fc4',{r:.95,t:'plaster'});m.box(0,-.5,0,1,1,1,{bevel:.05});m.use('#f0f2f5',{r:.8});for(const [x,z] of [[0,.502],[0,-.502]])m.quad(...(z>0?[[-.5,-.5,z],[.5,-.5,z],[.5,.08,z],[-.5,.08,z]]:[[.5,-.5,z],[-.5,-.5,z],[-.5,.08,z],[.5,.08,z]]));for(const x of [.502,-.502])m.quad(...(x>0?[[x,-.5,.5],[x,-.5,-.5],[x,.08,-.5],[x,.08,.5]]:[[x,-.5,-.5],[x,-.5,.5],[x,.08,.5],[x,.08,-.5]]));m.use('#1d4f95',{r:1});m.ball(0,.5,0,.34,.1,.34,{sides:16,from:.5})},
bag(m){m.use('#ffffff',{r:.5,t:'ribs'});m.box(0,.05,0,.34,.5,.22,{bevel:.03});m.use('#202226',{r:.5});m.rod([-.09,.55,0],[-.09,.72,0],.008,.008,{sides:4});m.rod([.09,.55,0],[.09,.72,0],.008,.008,{sides:4});m.box(0,.72,0,.2,.03,.03);for(const s of [-1,1])m.ball(s*.13,.03,0,.03,.03,.03,{sides:6})},
tug(m){m.use('#f0b323',{r:.4});m.box(0,.16,0,1,.42,1.5,{bevel:.05});m.box(0,.58,-.35,.9,.2,.7,{bevel:.03});m.use('#22252a',{r:.6});m.box(0,.6,.15,.8,.06,.4);m.rod([0,.6,.42],[0,1,.3],.02,.02,{sides:6});m.ring(0,1.02,.3,.16,.015,{rx:.5});for(const [x,z] of [[-.45,.5],[.45,.5],[-.45,-.5],[.45,-.5]])m.ball(x,.17,z,.08,.17,.17,{sides:10});m.use('#ff7a1a',{g:2});m.ball(.36,.84,-.5,.05,.07,.05)},
flat(m){m.use('#8a9097',{r:.5,m:.5});m.box(0,.24,0,1,.06,1.5);for(const s of [-1,1])m.rod([s*.45,.3,-.72],[s*.45,.8,-.72],.02,.02,{sides:5});m.rod([-.45,.8,-.72],[.45,.8,-.72],.02,.02,{sides:5});m.rod([0,.26,.75],[0,.26,1.1],.02,.02,{sides:5});m.use('#16171a',{r:.8});for(const [x,z] of [[-.4,.5],[.4,.5],[-.4,-.5],[.4,-.5]])m.ball(x,.12,z,.05,.12,.12,{sides:9})},
hoop(m){m.use('#2b2f36',{r:.4,m:.6});m.rod([0,0,-.5],[0,2.2,-.5],.06,.05);m.rod([0,2.2,-.5],[0,2.35,-.1],.05,.04);m.box(0,0,-.5,.9,.08,.9,{bevel:.02});m.use('#f4f6f8',{r:.3});m.box(0,1.95,-.08,1.3,.85,.05,{bevel:.01});m.use('#e04a2a',{r:.5});for(const [x,y,w,h] of [[0,2.14,.5,.03],[0,2.48,.5,.03]])m.box(x,y,-.05,w,h,.01);for(const s of [-1,1])m.box(s*.24,2.14,-.05,.03,.36,.01);m.use('#ff5a1f',{r:.4});m.ring(0,2.1,.22,.23,.016,{sides:22,tube:6});m.use('#f8f8f8',{r:.9});for(let i=0;i<10;i++){const a=i/10*TAU,b=a+.3;m.rod([Math.cos(a)*.23,2.1,.22+Math.sin(a)*.23],[Math.cos(b)*.14,1.72,.22+Math.sin(b)*.14],.005,.005,{sides:4,caps:false});m.rod([Math.cos(a)*.23,2.1,.22+Math.sin(a)*.23],[Math.cos(a-.3)*.14,1.72,.22+Math.sin(a-.3)*.14],.005,.005,{sides:4,caps:false})}},
drum(m){m.in(()=>{m.use('#c8202c',{r:.35});m.lathe([[.3,-.12],[.3,.12]],{sides:20});m.use('#e8c25a',{r:.25,m:.9});m.lathe([[.3,-.13],[.315,-.12],[.315,-.095],[.3,-.09]],{sides:20});m.lathe([[.3,.09],[.315,.095],[.315,.12],[.3,.13]],{sides:20});m.use('#f6f2e6',{r:.8});m.lathe([[.3,.12],[0,.125]],{sides:20});m.lathe([[0,-.125],[.3,-.12]],{sides:20})},0,1.02,.34,0,0,Math.PI/2)},
horn(m){m.use('#f0c24a',{r:.16,m:1});m.rod([.06,1.45,.1],[.06,1.45,.5],.014,.016,{sides:8});m.in(()=>m.lathe([[.016,0],[.03,.1],[.06,.18],[.13,.24],[.14,.245],[.05,.19],[.012,.12]],{sides:16}),.06,1.45,.48,Math.PI/2,0,0);m.ring(.06,1.38,.3,.06,.011,{rz:Math.PI/2});m.use('#20160a',{r:.9});},
shako(m){m.use('#ffffff',{r:.6});m.rod([0,1.74,0],[0,1.95,.01],.1,.115,{sides:12});m.use('#f0c24a',{r:.2,m:1});m.rod([0,1.74,0],[0,1.765,0],.108,.108,{sides:12});m.box(0,1.74,.11,.14,.012,.07);m.use('#ffffff',{r:.9});m.ball(0,2.03,.03,.035,.09,.035,{sides:8})},
cap(m){m.use('#ffffff',{r:.6});m.ball(0,1.71,0,.108,.1,.112,{sides:12,from:.5});m.box(0,1.71,.13,.15,.014,.11,{bevel:.005})},
apron(m){m.use('#ffffff',{r:.8});m.box(0,.72,.135,.3,.62,.02,{bevel:.008});m.use('#d2232a',{r:.7});m.box(0,1.14,.147,.13,.07,.008)},
wig(m){m.use('#f4f1e8',{r:.95});m.ball(0,1.69,-.02,.13,.12,.125,{sides:12,from:.4});for(const s of [-1,1])for(let i=0;i<4;i++)m.ball(s*.115,1.66-i*.055,-.01,.035,.03,.05,{sides:7});m.use('#15141a',{r:.9});m.lathe([[.4,.3],[.3,.9],[.25,1.35],[.16,1.47]],{sides:12})},
shades(m){m.use('#050506',{r:.06});m.box(0,1.632,.098,.2,.055,.03,{bevel:.012});for(const s of [-1,1])m.box(s*.1,1.65,.03,.012,.02,.15)},
camera(m){m.use('#17181b',{r:.5});m.box(0,1.56,.38,.16,.11,.09,{bevel:.012});m.rod([0,1.615,.42],[0,1.615,.54],.045,.05,{sides:12});m.box(0,1.67,.38,.07,.05,.05);m.use('#e9f4ff',{r:.3,g:.8});m.box(0,1.69,.406,.055,.03,.01)},
vac(m){m.use('#ffffff',{r:.3});m.box(0,.04,0,.34,.26,.5,{bevel:.06});m.use('#26282d',{r:.5});m.box(0,.3,-.05,.2,.05,.3,{bevel:.02});for(const s of [-1,1])m.in(()=>m.ring(0,0,0,.09,.03,{sides:14,tube:6}),s*.18,.1,-.15,0,0,Math.PI/2);m.rod([0,.02,1],[0,.02,1.16],.02,.02);m.box(0,.01,1.1,.42,.06,.14,{bevel:.015})},
heli(m){m.use('#2c5f8a',{r:.3,m:.2});m.ball(0,.2,.1,.62,.62,1.05,{sides:22});m.in(()=>m.rod([0,0,0],[0,.18,-2.5],.24,.07,{sides:12}),0,.35,-.6);m.use('#0e141b',{r:.06,m:.3});m.ball(0,.28,.42,.56,.5,.8,{sides:20});m.use('#f0c23c',{r:.4});m.box(0,.5,-3.15,.04,.6,.3,{bevel:.01});m.box(0,.2,-.2,1.27,.07,.9,{bevel:.02});m.use('#22252a',{r:.5,m:.4});m.rod([0,.8,0],[0,1.05,0],.07,.05);for(const s of [-1,1]){m.rod([s*.5,-.62,-.8],[s*.5,-.62,.95],.03,.03,{sides:7});for(const z of [-.35,.5])m.rod([s*.34,-.2,z],[s*.5,-.62,z],.02,.02,{sides:5})}m.in(()=>m.box(0,-.35,0,.02,.7,.07),.06,.58,-3.2)},
rotor(m){m.use('#1a1c20',{r:.6});m.ball(0,0,0,.09,.05,.09);for(let i=0;i<4;i++)m.in(()=>m.box(1.05,-.008,0,2,.016,.13),0,0,0,0,i*Math.PI/2,0)},
hand(m,pinch=false){
const skin='#d9a07a',L=(...p)=>{for(let i=1;i<p.length;i++){m.rod(p[i-1],p[i],.052-.006*i,.047-.006*i,{sides:10});m.ball(...p[i],.047-.006*i,.047-.006*i,.047-.006*i,{sides:10})}};m.use(skin,{r:.62});m.ball(0,.44,0,.15,.17,.085,{sides:16});m.rod([0,.5,0],[0,.82,0],.085,.1,{sides:14});const o=pinch?0:.07;
L([-.1,.42,.02],[-.15,.3,.05],[-.075-o,.16,.03],[-.02-o,.045,.0]);L([.08,.36,.02],[.13,.24,.05],[.085+o,.13,.03],[.02+o,.045,0]);L([.03,.33,.03],[.07,.2,.1],[.06,.17,.16]);L([-.02,.33,.03],[.01,.2,.1],[.01,.19,.16]);L([-.07,.35,.03],[-.05,.23,.1],[-.04,.22,.15]);
m.use('#f3d9c8',{r:.35});m.ball(.02+o,.05,.036,.02,.026,.01,{sides:8});m.use('#f2f3f5',{r:.7});m.rod([0,.78,0],[0,.9,0],.125,.13,{sides:16});m.use('#1b1f2b',{r:.85});m.rod([0,.88,0],[0,3.6,0],.15,.24,{sides:16});m.use('#e6c35a',{r:.2,m:1});for(let i=0;i<3;i++)m.ball(.13,.95+i*.06,.06,.014,.014,.014,{sides:7});
},
pinch(m){S.hand(m,true)},
hole(m){m.in(()=>{m.use('#050507',{r:1});m.lathe([[1.02,.0],[0,.002]],{sides:26,wave:jag})},0,0,0,Math.PI/2,0,0);for(let i=0;i<34;i++){const a=i/34*TAU,r=1.04*jag(a),q=Math.sin(i*7.3);m.in(()=>{m.use(['#a8452f','#93402c','#b65a40'][i%3],{r:.95,t:'concrete'});m.box(0,-.05,0,.24,.1,.12+q*.05)},Math.cos(a)*r,-Math.sin(a)*r,.01,q*.3,q*.2,i%2?.1:-.05)}},
disco(m){m.use('#cfd6de',{r:.08,m:1});for(let j=0;j<11;j++){const b=(j+.5)/11*Math.PI-Math.PI/2,n=Math.max(4,Math.round(Math.cos(b)*22));for(let i=0;i<n;i++){const a=i/n*TAU;m.in(()=>m.box(0,-.05,0,.1,.1,.012,{skip:'-z'}),Math.cos(b)*Math.sin(a)*.39,Math.sin(b)*.39,Math.cos(b)*Math.cos(a)*.39,-b,a,0)}}m.use('#3a3f47',{r:.4,m:.8});m.ball(0,0,0,.385,.385,.385,{sides:18});m.rod([0,.38,0],[0,.5,0],.03,.03);m.use('#15161a',{r:.8});m.rod([0,.5,0],[0,4,0],.008,.008,{sides:4,caps:false})},
bench(m){m.use('#5a3420',{r:.4,t:'wood'});m.box(0,0,0,2.1,1.05,.5,{bevel:.02});m.box(0,1.05,0,2.25,.06,.62,{bevel:.015});for(let i=-1;i<2;i++)m.box(i*.66,.2,.255,.5,.66,.02,{bevel:.008});m.use('#e0b84c',{r:.2,m:1});m.ring(0,.62,.27,.17,.018,{rx:Math.PI/2});m.use('#121214',{r:.3});m.ball(0,.62,.27,.12,.12,.03,{sides:16})},
gavel(m){m.use('#6b3d22',{r:.3,t:'wood'});m.rod([0,0,0],[0,.26,0],.013,.016);m.rod([-.08,.26,0],[.08,.26,0],.045,.045);m.use('#e0b84c',{r:.2,m:1});m.rod([-.02,.26,0],[.02,.26,0],.048,.048)},
frame(m,w=1.1){m.use('#4a2f20',{r:.5,t:'wood'});for(const s of [-1,1])m.box(s*.58,0,0,.14,2.2,.2,{bevel:.01});m.box(0,2.2,0,1.3,.16,.2,{bevel:.01});for(const s of [-1,1]){const x=s*(.65+w/2);m.use('#b4563c',{r:.95,t:'brick'});m.box(x,0,0,w,2.5,.12);m.use('#e9dfca',{r:.6});m.box(x,0,.065,w,.12,.02);m.box(x,0,-.065,w,.12,.02);m.use('#8d3f2b',{r:.95,t:'concrete'});for(let i=0;i<9;i++)m.box(s*(.65+w+.05+(i%2)*.05),.08+i*.27,0,.18,.11,.118)}m.use('#b4563c',{r:.95,t:'brick'});m.box(0,2.36,0,1.3,.14,.12);m.use('#35ff8a',{g:1.6});m.box(0,2.395,.065,.42,.07,.02)},
door(m){S.frame(m,.2)},
counter(m){m.use('#f2f3f5',{r:.35});m.box(0,0,0,3.4,1,.6,{bevel:.02});m.use('#d2232a',{r:.35});m.box(0,.62,.01,3.42,.18,.6);m.use('#1f57a8',{r:.35});m.box(0,.44,.01,3.42,.06,.6);m.use('#c9ced4',{r:.2,m:.9});m.box(0,1,0,3.5,.05,.72,{bevel:.01});for(const x of [-1.1,-.35]){m.box(x,1.05,-.05,.5,.72,.42,{bevel:.03});m.use('#17181b',{r:.4});m.box(x,1.12,.17,.36,.3,.02);m.use('#c9ced4',{r:.2,m:.9});m.rod([x,1.38,.16],[x,1.38,.3],.02,.02);m.rod([x,1.38,.28],[x,1.28,.28],.022,.03)}m.use('#d2232a',{r:.5});for(const s of [-1,1])m.rod([s*1.65,1,-.25],[s*1.65,2.5,-.25],.03,.03,{sides:8})},
tv(m){m.use('#15161a',{r:.35});m.box(0,-.33,-.05,1.12,.66,.07,{bevel:.015});m.rod([-.3,.33,-.05],[-.3,3,-.05],.008,.008,{sides:4,caps:false});m.rod([.3,.33,-.05],[.3,3,-.05],.008,.008,{sides:4,caps:false})},
board(m){m.use('#ffffff',{r:.5,t:'sign',g:.9});m.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],{uv:[0,0,1,1],cut:9});m.quad([.5,-.5,-.004],[-.5,-.5,-.004],[-.5,.5,-.004],[.5,.5,-.004],{uv:[0,0,1,1],cut:9})},
stick(m){m.use('#e3c08a',{r:.3,t:'wood'});m.rod([0,0,0],[0,0,1],.5,.5,{sides:12});for(let i=0;i<5;i++){m.use(i%2?'#1c1410':'#e8b84c',{r:.3,m:i%2?0:.8});m.rod([0,0,.1+i*.2],[0,0,.102+i*.2],.54,.54,{sides:12})}},
cable(m){m.use('#26282d',{r:.6,m:.5});m.rod([0,0,0],[0,0,1],.5,.5,{sides:5,caps:false})},
pane(m){m.use('#ffffff',{r:.9,t:'sign',g:1});m.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],{uv:[0,1,1,0],cut:9});m.use('#8f7c33',{r:.8});for(const s of [-1,1]){m.box(s*.51,-.52,0,.02,1.04,.1);m.box(0,s*.51-.01,0,1.02,.02,.1)}},
sun(m){m.use('#ffb27a',{r:1,g:1.25});m.in(()=>m.lathe([[1,0],[0,.002]],{sides:44}),0,0,0,Math.PI/2,0,0)},
beam(m){m.use('#ffffff',{r:1,g:1});m.lathe([[.02,0],[1,-1]].reverse(),{sides:18})},
plank(m){m.use('#d9c78a',{r:.85,t:'plaster'});m.box(0,0,0,2.4,2.9,.08);m.use('#8f8250',{r:.8});m.box(0,0,.045,2.4,.12,.02)},
shutter(m){m.use('#9aa2ab',{r:.45,m:.5,t:'ribs'});m.box(0,0,0,2.2,2.2,.05);m.use('#33373d',{r:.6});m.box(0,2.2,0,2.4,.4,.14);for(const s of [-1,1])m.box(s*1.15,0,0,.1,2.3,.12)},
trunk(m){m.use('#3b6f3a',{r:.9});m.rod([0,0,0],[.1,1.9,0],.09,.06,{sides:8});for(let i=0;i<7;i++){const a=i/7*TAU;m.tube([[.1,1.9,0],[.1+Math.cos(a)*.4,2.15,Math.sin(a)*.4],[.1+Math.cos(a)*.95,1.8,Math.sin(a)*.95]],.05,{sides:5,flat:.3})}},
jet(m){m.use('#f4f6f8',{r:.25});m.in(()=>m.lathe([[0,-.5],[.03,-.47],[.05,-.4],[.052,.25],[.03,.42],[0,.5]].map(p=>[p[0],p[1]]),{sides:12}),0,0,0,-Math.PI/2,0,0);m.use('#2a6fd0',{r:.3});m.prism([[-.5,.12],[-.5,.06],[0,-.12],[.5,.06],[.5,.12],[0,.04]].map(p=>[p[0],-p[1]]).reverse(),-.01,.006);m.box(0,.03,-.42,.012,.16,.09);m.box(0,.03,-.42,.3,.01,.06)},
die(m){m.use('#ffffff',{r:.22});m.box(0,-.5,0,1,1,1,{bevel:.1});m.use('#15151a',{r:.5});const P={1:[[0,0]],2:[[-.25,-.25],[.25,.25]],3:[[-.27,-.27],[0,0],[.27,.27]],4:[[-.25,-.25],[.25,.25],[-.25,.25],[.25,-.25]],5:[[-.27,-.27],[.27,.27],[-.27,.27],[.27,-.27],[0,0]],6:[[-.25,-.28],[.25,-.28],[-.25,0],[.25,0],[-.25,.28],[.25,.28]]},d=.495,F={1:(a,b)=>[a,d,b],6:(a,b)=>[a,-d,b],2:(a,b)=>[a,b,d],5:(a,b)=>[a,b,-d],3:(a,b)=>[d,a,b],4:(a,b)=>[-d,a,b]};for(const n in P)for(const [a,b] of P[n]){const p=F[n](a,b),s=p.map(v=>Math.abs(v)===d?.018:.088);m.ball(...p,...s,{sides:10,rows:6})}},
lantern(m){m.use('#ffffff',{r:.7,g:1.15});m.lathe([[.06,0],[.13,.03],[.175,.1],[.185,.15],[.175,.2],[.13,.27],[.06,.3]],{sides:14,wave:a=>1+.03*Math.cos(a*14)});m.use('#e0b040',{r:.3,m:.8});m.rod([0,-.02,0],[0,.01,0],.07,.07,{sides:10});m.rod([0,.29,0],[0,.32,0],.07,.07,{sides:10});m.use('#e8a02a',{r:.9});m.rod([0,-.02,0],[0,-.16,0],.012,.022,{sides:5})},
fish(m){m.use('#ffffff',{r:.25});m.ball(0,0,0,.032,.062,.12,{sides:14,rows:9});m.use('#f4f6fa',{r:.3});m.ball(0,0,.035,.0335,.064,.016,{sides:12,rows:7});m.use('#f0c070',{r:.5});for(const s of [-1,1])m.quad([0,s*.065,-.175],[0,0,-.085],[.004,0,-.085],[.004,s*.065,-.175],{two:true});m.ball(0,0,-.135,.006,.055,.04,{sides:8,rows:6});m.ball(0,.066,-.01,.005,.03,.05,{sides:8,rows:5});for(const s of [-1,1]){m.use('#ffffff',{r:.1});m.ball(s*.026,.014,.082,.011,.013,.013,{sides:8,rows:6});m.use('#0a0a0c',{r:.05});m.ball(s*.034,.014,.085,.005,.007,.007,{sides:6,rows:5})}},
eye(m){m.use('#f6f3ea',{r:.12,g:.35});m.ball(0,0,0,1,1,1,{sides:22,rows:14});m.use('#3f8f6a',{r:.1,g:.5});m.ball(0,0,.72,.52,.52,.36,{sides:18,rows:8});m.use('#050506',{r:.04});m.ball(0,0,.9,.26,.26,.2,{sides:14,rows:7})},
record(m){m.use('#101013',{r:.18});m.rod([0,-.003,0],[0,.003,0],.15,.15,{sides:26});m.use('#ffffff',{r:.6});m.rod([0,-.0045,0],[0,.0045,0],.05,.05,{sides:16});m.use('#101013');m.rod([0,-.0055,0],[0,.0055,0],.007,.007,{sides:6})},
token(m){m.use('#e8b83c',{r:.2,m:1});m.rod([0,-.003,0],[0,.003,0],.022,.022,{sides:10})},
pizza(m){m.use('#c98a3c',{r:.8});m.box(0,-.012,0,.17,.018,.13,{bevel:.006});m.use('#d8402a',{r:.6});m.box(0,.006,0,.155,.004,.115);m.use('#f6d070',{r:.6});m.box(0,.009,0,.145,.005,.105,{bevel:.002});m.use('#b02a20',{r:.5});for(const [x,z] of [[-.045,-.025],[.03,.02],[.05,-.03],[-.03,.03]])m.ball(x,.015,z,.016,.004,.016,{sides:8,rows:4})},
milk(m){m.use('#f6f8fb',{r:.5});m.box(0,-.05,0,.07,.085,.07);m.use('#2f6fd0',{r:.5});m.box(0,-.032,0,.0715,.03,.0715);m.use('#f6f8fb',{r:.5});m.prism([[-.035,-.035],[.035,-.035],[0,-.062]].map(p=>[p[0],-p[1]]),-.035,.035)},
capsule(m){m.use('#ffffff',{r:.25});m.ball(0,0,0,.05,.05,.05,{sides:14,rows:10});m.use('#eaf3f8',{r:.08});m.ball(0,0,0,.0515,.0515,.0515,{sides:14,rows:9,from:.5});m.use('#c8d0d8',{r:.3});m.ring(0,0,0,.051,.003,{sides:16,tube:4})},
plush(m){m.use('#ffffff',{r:.95});m.ball(0,0,0,.085,.1,.075,{sides:12,rows:9});m.ball(0,.14,.01,.075,.07,.068,{sides:12,rows:9});for(const s of [-1,1]){m.ball(s*.058,.2,0,.027,.027,.016,{sides:8,rows:6});m.ball(s*.088,.03,.02,.03,.05,.03,{sides:8,rows:6});m.ball(s*.045,-.085,.04,.035,.03,.05,{sides:8,rows:6})}m.use('#f5ead8',{r:.95});m.ball(0,.122,.065,.03,.024,.022,{sides:8,rows:6});m.use('#121214',{r:.2});m.ball(0,.13,.086,.01,.008,.006,{sides:6,rows:4});for(const s of [-1,1])m.ball(s*.028,.155,.07,.008,.009,.006,{sides:6,rows:4})},
flake(m){m.use('#ffffff',{r:.8});m.box(0,-.002,0,.03,.004,.018)}
};
function star(m){
const P=(l,c,o={})=>m.use(c,{r:.9,b:l,...o}),s9={sides:9};
for(const [l,s] of [[4,-1],[5,1]]){P(l,'#131316');m.rod([s*.1,.86,0],[s*.12,.16,0],.115,.13,s9);P(l,'#09090a',{r:.45});m.box(s*.12,0,.04,.19,.19,.36,{bevel:.05})}
P(0,'#0f0f12');m.lathe([[.24,.56],[.29,.74],[.31,1.1],[.3,1.34],[.2,1.5],[.1,1.56],[0,1.57]],{sides:12,wave:a=>.8+.24*Math.abs(Math.cos(a))});P(0,'#1b1b20');m.box(0,.72,.245,.02,.72,.012);
for(const [l,s] of [[2,-1],[3,1]]){P(l,'#0f0f12');m.ball(s*.25,1.4,0,.13,.13,.13,{sides:9});m.rod([s*.27,1.4,0],[s*.33,1.08,0],.12,.11,s9);m.rod([s*.33,1.1,0],[s*.34,.84,.02],.11,.115,s9);P(l,'#5b3b2a',{r:.7});m.ball(s*.34,.79,.03,.05,.06,.045,{sides:7})}
P(1,'#5b3b2a',{r:.65});m.rod([0,1.5,0],[0,1.6,.005],.055,.055,{sides:8,caps:false});m.ball(0,1.69,.01,.098,.122,.108,{sides:14,rows:10});P(1,'#0e0b0a',{r:.95});m.ball(0,1.71,-.006,.103,.112,.108,{sides:14,rows:8,from:.56});m.ball(0,1.615,.045,.07,.035,.068,{sides:10});P(1,'#050506',{r:.05});m.box(0,1.668,.1,.2,.062,.03,{bevel:.014});for(const s of [-1,1])m.box(s*.1,1.69,.035,.012,.022,.15);P(1,'#5b3b2a');m.ball(0,1.655,.118,.016,.022,.016,{sides:6});P(0,'#f0c24a',{r:.15,m:1});m.ring(0,1.42,.1,.15,.011,{sides:20,tube:6,rx:.9});
}
function manny(m){
const P=(l,c='#e9dccb',o={})=>m.use(c,{r:.28,b:l,...o}),s=(l,a,b,r,q)=>{P(l);m.rod(a,b,r,q,{sides:12});m.ball(...b,q*1.08,q*1.08,q*1.08,{sides:10})};
for(const [l,x] of [[4,-1],[5,1]]){s(l,[x*.09,.86,0],[x*.09,.46,0],.075,.05);s(l,[x*.09,.46,0],[x*.095,.08,0],.05,.032);P(l);m.ball(x*.095,.04,.05,.04,.04,.1,{sides:10})}P(0);m.lathe([[.13,.82],[.15,.9],[.115,1.08],[.165,1.3],[.15,1.41],[.05,1.47],[0,1.48]],{sides:16,wave:a=>.76+.24*Math.abs(Math.cos(a))});P(0,'#3b3b40',{r:.4,m:.6});m.lathe([[.118,1.075],[.121,1.085],[.118,1.095]],{sides:16,wave:a=>.78+.24*Math.abs(Math.cos(a))});m.box(0,0,0,.42,.02,.42,{bevel:.006});
for(const [l,x] of [[2,-1],[3,1]]){s(l,[x*.2,1.4,0],[x*.235,1.12,0],.05,.036);s(l,[x*.235,1.12,0],[x*.24,.85,.02],.036,.025);P(l);m.ball(x*.242,.79,.03,.022,.065,.035,{sides:9})}P(1);m.rod([0,1.44,0],[0,1.56,0],.045,.045,{sides:12});m.ball(0,1.67,.005,.088,.125,.1,{sides:16,rows:12});m.ball(0,1.66,.1,.014,.03,.02,{sides:8});
}
function entity(m){
const P=(l,c='#0b0b0c')=>m.use(c,{r:.95,b:l}),s=(l,a,b,r,q)=>{P(l);m.rod(a,b,r,q,{sides:7});m.ball(...b,q*1.2,q*1.2,q*1.2,{sides:7})};
for(const [l,x] of [[4,-1],[5,1]]){s(l,[x*.06,.88,0],[x*.07,.45,.03],.035,.022);s(l,[x*.07,.45,.03],[x*.07,.03,0],.022,.016);P(l);m.box(x*.07,0,.05,.05,.025,.17)}P(0);m.lathe([[.06,.84],[.075,.95],[.05,1.1],[.1,1.33],[.09,1.41],[.03,1.47]],{sides:10,wave:a=>.7+.3*Math.abs(Math.cos(a))});
for(const [l,x] of [[2,-1],[3,1]]){s(l,[x*.12,1.4,0],[x*.17,1.02,-.02],.026,.018);s(l,[x*.17,1.02,-.02],[x*.18,.6,.03],.018,.012);P(l);for(let i=-1;i<2;i++)m.rod([x*.18,.6,.03+i*.015],[x*(.185+i*.008),.42,.04+i*.035],.008,.004,{sides:4})}P(1);m.rod([0,1.44,0],[0,1.6,.02],.022,.022,{sides:7});m.ball(0,1.72,.02,.062,.13,.075,{sides:12,rows:9});m.use('#e8e2c8',{g:1.1,b:1});for(const x of [-1,1])m.ball(x*.024,1.735,.086,.008,.008,.006,{sides:6});
}
const ACTORS={figure,suit:m=>figure(m,{suit:true}),skeleton,star,manny,entity};
const AWAY={figure:small,suit:m=>small(m,{suit:true})};
const MOST={ball:700,bill:260,brick:90,blob:200,flake:200,cone:60,car:40,chair:60,sofa:40,crate:40,bag:40,cart:12,figure:620,suit:60,skeleton:60,star:3,camera:40,shades:40,shako:30,horn:20,drum:12,cap:30,apron:30,wig:6,basket:12,frame:4,plank:40,shutter:8,flat:8,jet:12,trunk:20,cup:40,round:60,die:12,lantern:60,fish:80,eye:60,record:80,token:420,pizza:90,milk:60,capsule:160,plush:80};
class Stuff{
constructor(app){this.app=app;this.v=app.view;this.pools=new Map();this.boards=new Map();this.used=new Set()}
pool(name){let p=this.pools.get(name);if(!p){const a=ACTORS[name];p=new Many(a||S[name],MOST[name]||24,{people:!!a,small:AWAY[name]||null});this.pools.set(name,p)}return p}
put(name,x,y,z,o){this.pool(name).put(x,y,z,o)}
clear(dx,dz,top){
const e=this.v.eye,X=EX+.06,Z=EZ+.06;let a=0,b=1e9;for(const [o,d,h] of [[e[0],dx,X],[e[2],dz,Z]]){if(Math.abs(d)<1e-5){if(Math.abs(o)>h)return 1;continue}const p=(-h-o)/d,q=(h-o)/d;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}
if(a>b||a<=1)return 1;const over=top-e[1]*(1-1/a);return over<=0?1:Math.max(0,1-over/.14);
}
person(x,y,z,yaw,act,p=0,{c=null,s=1,kind='figure',rx=0,rz=0,wear=null,wc=null}={}){
const e=this.v.eye,dx=x-e[0],dz=z-e[2];s*=this.clear(dx,dz,y+1.92*s);if(s<.02)return;const o={yaw,s,rx,rz,c:c||coat(Math.floor(p*997)),w:act+Math.min(.98,p)};if(dx*dx+dz*dz<.45*s*s&&Math.abs(y+s-e[1])<1.3*s)return;this.pool(kind).put(x,y,z,o);if(wear)for(const w of wear)this.pool(w).put(x,y,z,{yaw,s,rx,rz,c:wc||[1,1,1]});
}
one(name,x,y,z,q,s,o){this.used.add(name);this.v.thing('chaos '+name,()=>{const m=new Mesh();S[name](m);return m},x,y,z,q||[0,0,0,1],s||1,o)}
span(name,a,b,w,o){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1e-3;this.one(name,...a,Q.between([0,0,1],[d[0]/l,d[1]/l,d[2]/l]),[w,w,l],o)}
echo(x,y,z,q,w,h){if(this.mirror)this.one('pane',x,y,z,q,[w,h,1],{uSign:this.mirror,uBright:1.15})}
catch(){
const gpu=this.v.gpu,gl=gpu.gl,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(!this.mirror)this.mirror=new Texture(gpu,{w:4,h:4,mips:false,plain:true});gl.bindTexture(gl.TEXTURE_2D,this.mirror.id);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,w,h,0);
}
board(key,paint,x,y,z,q,w,h,{px=512,glow=1,live=false}={}){
let b=this.boards.get(key);if(!b){const c=document.createElement('canvas');c.width=px;c.height=Math.max(16,Math.round(px*h/w/16)*16);b={c,t:null,g:c.getContext('2d')};this.boards.set(key,b);paint(b.g,c.width,c.height);b.t=new Texture(this.v.gpu,{w:c.width,h:c.height,source:c,mips:!live,aniso:!live})}else if(live){paint(b.g,b.c.width,b.c.height);b.t.put(b.c)}
this.one('board',x,y,z,q,[w,h,1],{uSign:b.t,uBright:glow});
}
begin(){for(const p of this.pools.values())p.clear()}
flush(){for(const p of this.pools.values())p.draw(this.v)}
free(){const v=this.v;for(const p of this.pools.values())p.free(v);this.pools.clear();if(this.mirror){v.gpu.drop(this.mirror);this.mirror=null}for(const b of this.boards.values())v.gpu.drop(b.t);this.boards.clear();for(const n of this.used){const k='chaos '+n,s=v.meshes.get(k);if(s){v.gpu.drop(s);v.meshes.delete(k)}}this.used.clear()}
}
class Swarm{
constructor(most){this.list=[];this.most=most}
get n(){return this.list.length}
add(kind,x,y,z,vx,vy,vz,o={}){if(this.list.length>=this.most){const i=this.list.findIndex(p=>p.t>p.life*.5);if(i<0)return null;this.list.splice(i,1)}const p={kind,x,y,z,vx,vy,vz,r:.02,c:[1,1,1],life:5,g:9.8,bounce:.45,drag:0,spin:7,t:0,a:Math.random()*6,b:Math.random()*6,still:0,...o};if(!p.size)p.size=p.r;this.list.push(p);return p}
burst(kind,n,[x,y,z],{up=2,out=2,spread=.2,dir=[0,0,0],color=null,...o}={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,k=Math.sqrt(Math.random())*out;this.add(kind,x+(Math.random()-.5)*spread,y+(Math.random()-.5)*spread,z+(Math.random()-.5)*spread,dir[0]+Math.cos(a)*k,dir[1]+up*(.4+Math.random()*.9),dir[2]+Math.sin(a)*k,{...o,c:color?color(i):o.c||[1,1,1],r:(o.r||.02)*(.8+Math.random()*.4),life:(o.life||5)*(.7+Math.random()*.6)})}}
step(dt,pull=null){
const keep=[];for(const p of this.list){
p.t+=dt;if(p.t>p.life)continue;if(pull)pull(p,dt);if(!p.still){
p.vy-=p.g*dt;if(p.drag){const q=Math.exp(-p.drag*dt);p.vx*=q;p.vy*=q;p.vz*=q}if(p.flutter){p.x+=Math.sin(p.t*3+p.a)*p.flutter*dt;p.z+=Math.cos(p.t*2.3+p.b)*p.flutter*dt}
const was=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const over=Math.abs(p.x)<EX&&Math.abs(p.z)<EZ;
if(over&&was-p.r>=-.05&&p.y-p.r<(Math.abs(p.x)<EX-.13&&Math.abs(p.z)<EZ-.13?0:RAIL_TOP)){const top=Math.abs(p.x)<EX-.13&&Math.abs(p.z)<EZ-.13?0:RAIL_TOP;p.y=top+p.r;p.vy=Math.max(.9,Math.abs(p.vy)*Math.max(.5,p.bounce));const l=Math.hypot(p.x,p.z)||1;p.vx+=p.x/l*.5;p.vz+=p.z/l*.5}
else if(over&&p.y<-.05&&was<-.05&&p.y>FL+.2){if(EX-Math.abs(p.x)<EZ-Math.abs(p.z)){p.x=Math.sign(p.x)*EX;p.vx=Math.sign(p.x)*Math.abs(p.vx)*.5}else{p.z=Math.sign(p.z)*EZ;p.vz=Math.sign(p.z)*Math.abs(p.vz)*.5}}
else if(p.y-p.r<FL){p.y=FL+p.r;if(Math.abs(p.vy)<.5||p.bounce<=0){p.vy=0;p.vx*=.9;p.vz*=.9;if(Math.hypot(p.vx,p.vz)<.1)p.still=1}else{p.vy=-p.vy*p.bounce;p.vx*=.85;p.vz*=.85}}
}
keep.push(p);
}
this.list=keep;
}
draw(s){for(const p of this.list){const k=Math.min(1,(p.life-p.t)*3),sp=p.still?0:1;if(sp)p.turn=(p.turn||0)+Math.min(.06,this.dt||.016)*p.spin;const a=p.turn||0;s.put(p.kind,p.x,p.y,p.z,{yaw:p.a+a*.6,rx:p.flat&&p.still?0:p.b+a,rz:0,s:p.size*k,c:p.c})}}
clear(){this.list.length=0}
}
const RAINBOW=[[1,.82,.1],[.12,.35,.9],[.9,.15,.13],[.4,.2,.65],[1,.5,.1],[.1,.55,.3],[.6,.12,.15],[.06,.06,.07]];
const ballColor=i=>RAINBOW[((i%8)+8)%8];
return {FL,RAINBOW,Stuff,Swarm,ballColor}});
def('chaos/noise.js',()=>{
const hz=n=>440*2**((n-69)/12);
class Noise{
constructor(sound,loud){this.s=sound;this.loud=loud;this.last=new Map();this.sum=0;this.at=0}
room(now,need){this.sum=Math.max(0,this.sum-(now-this.at)*2.2);this.at=now;const k=1/(1+this.sum*.55);this.sum+=need;return k}
play(name,o={}){
const s=this.s,f=SOUNDS[name],l=this.loud();if(!s.on||!f||l<=0)return;const now=s.ctx.currentTime,gap=o.gap??.05;if(now-(this.last.get(name)??-9)<gap)return;this.last.set(name,now);
const k=(o.k??1)*l*this.room(now,BIG.has(name)?1:.3),p=o.pan??(o.x!==undefined?s.pan(o.x,o.z||0):0),r=()=>s.rnd();s.way=s.fx;
f({T:(q,a={})=>s.tone(q,{pan:p,...a,g:(a.g??.2)*k}),H:(q,a={})=>s.hiss(q,{pan:p,...a,g:(a.g??.2)*k}),r,o,play:(n,a={})=>s.play(n,{pan:p,...a,k:(a.k??1)*k})});s.way=null;
}
talk(syllables,o={}){const l=this.loud();if(l>0&&this.s.on)this.s.voice(syllables,{bus:this.s.fx,...o})}
}
const BIG=new Set(['crash','boom','blast','horns','airhorn','roar','drop','collapse','rumble']);
const SOUNDS={
crash:({T,H,r})=>{H(900,{d:.5,g:.9,q:.4,to:300});H(3200,{d:.35,g:.4,q:.5});T(85,{d:.5,g:.8,to:38});for(let i=0;i<10;i++)T(900+r()*3200,{t:.04+r()*.5,d:.06+r()*.1,g:.08,type:'triangle'});for(let i=0;i<6;i++)H(700+r()*900,{t:.1+r()*.6,d:.05,g:.2,q:2})},
screech:({T,H})=>{T(1150,{d:.7,g:.09,to:820,type:'sawtooth',cut:2600,a:.03});T(1390,{d:.65,g:.07,to:930,type:'sawtooth',cut:2600,a:.03});H(2200,{d:.7,g:.16,q:4,to:1500,a:.03})},
motor:({T,H,o})=>{const f=o.f||62;T(f,{d:.36,g:.22,to:f*1.25,type:'sawtooth',cut:420,a:.05});T(f*1.5,{d:.34,g:.12,to:f*1.8,type:'square',cut:380,a:.05});H(160,{d:.3,g:.12,type:'lowpass',q:.7,a:.05})},
honk:({T,o})=>{const f=o.f||370;for(const m of [1,1.26])T(f*m,{d:o.d||.3,g:.11,type:'square',cut:1900,a:.01})},
boom:({play})=>play('boom',{k:.75}),
blast:({T,H})=>{T(120,{d:.5,g:.7,to:34});H(420,{d:.55,g:.7,q:.4,to:110});T(760,{d:.18,g:.14,to:140,type:'triangle'})},
collapse:({T,H,r})=>{H(300,{d:1.4,g:.8,q:.4,to:90});for(let i=0;i<22;i++){const t=r()**1.5*1.3;H(1400+r()*1800,{t,d:.022,g:.2*(1-t*.5),q:2});T(900+r()*900,{t,d:.025,g:.06})}},
squeak:({T,r})=>{const f=900+r()*260;T(f,{d:.16,g:.07,to:f*1.5,type:'triangle',a:.03});T(f*1.3,{t:.19,d:.14,g:.06,to:f*.95,type:'triangle',a:.03})},
drop:({T,H})=>{T(160,{d:1.1,g:.8,to:31});T(80,{t:.02,d:1.2,g:.5,to:29,type:'triangle'});H(240,{d:.2,g:.4,type:'lowpass'})},
airhorn:({T})=>{for(const [t,d] of [[0,.13],[.17,.13],[.34,.5]])for(const m of [1,1.005,1.5])T(466*m,{t,d,g:.06,type:'sawtooth',cut:2300,a:.008})},
horns:({T})=>{for(const n of [50,57,62,66])T(hz(n),{d:.9,g:.09,type:'sawtooth',cut:1100,a:.03,wet:.5})},
boing:({T,o})=>{const f=o.f||180;T(f,{d:.34,g:.24,to:f*2.3,type:'triangle'});T(f*1.5,{t:.05,d:.3,g:.1,to:f*3.2})},
pops:({T,r,o})=>{for(let i=0;i<(o.n||8);i++)T(320+r()*480,{t:r()*(o.long||.6),d:.05,g:.12,to:700+r()*500,type:'triangle'})},
rattle:({H,T,r})=>{for(let i=0;i<9;i++){H(1700+r()*1500,{t:i*.045+r()*.02,d:.025,g:.15,q:3});if(i%3===0)T(900+r()*500,{t:i*.045,d:.03,g:.04,type:'square',cut:2400})}},
clack:({H,T,r,o})=>{for(let i=0;i<(o.n||6);i++){const t=r()*(o.long||.4);H(2500+r()*1200,{t,d:.018,g:.22,q:2});T(1900+r()*700,{t,d:.02,g:.09})}},
cheer:({H,T,r,o})=>{const d=o.d||1.4;H(1100,{d,g:.24,q:.8,a:.18,to:1500});H(2300,{d:d*.9,g:.12,q:1,a:.2});for(let i=0;i<7;i++){const f=300+r()*420;T(f,{t:r()*.5,d:.3+r()*.5,g:.02,to:f*1.25,type:'sawtooth',cut:1500,a:.06})}},
gasp:({H})=>{H(700,{d:.5,g:.2,q:1.2,a:.16,to:1700});H(1500,{d:.4,g:.1,q:1,a:.14,to:2600})},
aww:({T,r})=>{for(let i=0;i<8;i++){const f=190+r()*190;T(f,{t:r()*.08,d:.9,g:.028,to:f*.72,type:'sawtooth',cut:820,a:.08})}},
murmur:({T,H,r})=>{for(let i=0;i<7;i++){const f=110+r()*170;T(f,{t:r()*.5,d:.12+r()*.14,g:.028,to:f*(.85+r()*.3),type:'sawtooth',cut:600+r()*700,a:.02})}H(600,{d:.7,g:.03,q:.7,a:.1})},
feet:({H,r,o})=>{for(let i=0;i<(o.n||8);i++)H(260+r()*220,{t:r()*.4,d:.035,g:.12,q:1.4})},
rotor:({H,T})=>{for(let i=0;i<4;i++){H(190,{t:i*.085,d:.06,g:.34,q:.7,type:'lowpass'});T(64,{t:i*.085,d:.05,g:.2,to:48})}},
hover:({T})=>{T(210,{d:.5,g:.06,type:'sawtooth',cut:900,a:.05});T(212.6,{d:.5,g:.06,type:'sawtooth',cut:900,a:.05})},
suck:({H,T})=>{H(1300,{d:.4,g:.2,q:2,to:2600,a:.02});T(420,{d:.35,g:.1,to:1500,type:'triangle'})},
flash:({H})=>{H(3600,{d:.02,g:.14});H(2600,{t:.05,d:.03,g:.1})},
gavel:({T,H})=>{for(const t of [0,.24]){T(310,{t,d:.07,g:.3,to:170,type:'triangle'});H(1100,{t,d:.03,g:.3,q:1.5})}},
whistle:({T})=>{for(let i=0;i<9;i++)T(2450+(i%2)*190,{t:i*.045,d:.05,g:.05,type:'triangle'})},
swish:({H})=>H(3000,{d:.24,g:.16,q:.8,to:5200,a:.03}),
dribble:({T,H})=>{T(95,{d:.1,g:.35,to:60});H(700,{d:.03,g:.12})},
squelch:({T,H,r})=>{for(let i=0;i<4;i++){T(190+r()*130,{t:i*.05,d:.08,g:.12,to:80+r()*60,type:'triangle'});H(600,{t:i*.05,d:.05,g:.12,q:2,to:280})}},
rumble:({T,H})=>{H(95,{d:1,g:.7,q:.6,type:'lowpass',a:.15});T(38,{d:1,g:.4,a:.15,type:'triangle'})},
warp:({T})=>{T(70,{d:1.1,g:.2,to:420,type:'sawtooth',cut:800,a:.2});T(840,{d:1,g:.06,to:110,a:.1})},
glitch:({T,H,r})=>{for(let i=0;i<7;i++){const t=i*.055;if(r()<.5)T(120+r()*1900,{t,d:.04,g:.07,type:'square',cut:2600});else H(1000+r()*3000,{t,d:.035,g:.13,q:5})}},
error:({T})=>{T(415,{d:.16,g:.12,type:'triangle'});T(311,{t:.14,d:.34,g:.12,type:'triangle'})},
fanfare:({T})=>[62,62,62,67,71,74].forEach((n,i)=>{const t=[0,.12,.24,.36,.6,.78][i];for(const o of [0,-12])T(hz(n+o),{t,d:i>4?.9:.2,g:.1,type:'sawtooth',cut:1900,a:.012,wet:.4})}),
march:({T,H,o})=>{const b=(o.bar||0)%4,q=.25,M=[[67,-1,64,67,72,-1,71,72],[74,-1,71,67,69,-1,67,-1],[65,-1,69,72,76,-1,74,72],[71,74,67,71,72,-1,72,-1]][b],B=[48,43,41,43][b];M.forEach((n,i)=>{if(n>0)for(const m of [0,-12])T(hz(n+m),{t:i*q,d:q*.86,g:m?.05:.075,type:'sawtooth',cut:2100,a:.012});if(i%2===0){T(hz(B+(i%4?7:0)-12),{t:i*q,d:q*.9,g:.2,type:'triangle',cut:600});H(1900,{t:i*q+q,d:.06,g:.14,q:.8})}if(i%4===0)T(74,{t:i*q,d:.14,g:.4,to:44});if(i%4===2)H(5200,{t:i*q,d:.3,g:.08,q:.6})})},
groove:({T,H,o})=>{const b=(o.bar||0)%4,q=.125,N=[45,41,48,43][b];for(let i=0;i<16;i++){if(i%4===0)T(105,{t:i*q,d:.13,g:.42,to:44});if(i%4===2)H(7800,{t:i*q,d:.08,g:.08,q:.7});if(i===4||i===12)H(1700,{t:i*q,d:.13,g:.18,q:.6});if([0,3,6,8,11,14].includes(i))T(hz(N-12+(i%8===6?12:i%8===3?7:0)),{t:i*q,d:q*1.3,g:.16,type:'sawtooth',cut:700})}for(const n of [12,15+(b%2),19])for(const t of [2,6.02,10])T(hz(N+n),{t:t*q,d:.1,g:.045,type:'sawtooth',cut:2400})},
stage:({T,H,o})=>{const b=(o.bar||0)%4,N=[40,40,43,38][b];for(const n of [0,7,12,15,19])T(hz(N+n),{d:1.9,g:.05,type:'sawtooth',cut:700,a:.25,wet:.5});for(const t of [0,.75,1.25])T(82,{t,d:.2,g:.5,to:36});for(const t of [.5,1.5])H(1500,{t,d:.16,g:.25,q:.6,wet:.5})},
machine:({T,H,r})=>{T(118,{d:.4,g:.13,type:'sawtooth',cut:500});H(420,{d:.4,g:.1,q:2});if(r()<.5)T(1400+r()*500,{t:r()*.3,d:.05,g:.08,type:'square',cut:2600})},
gulp:({T})=>{T(190,{d:.14,g:.3,to:90});T(120,{t:.12,d:.16,g:.28,to:250})},
roar:({play})=>play('roar',{k:.8}),whoosh:({play})=>play('whoosh'),paw:({play,o})=>play('paw',{n:o.n}),bones:({play,o})=>play('bones',{n:o.n}),ding:({play})=>play('ding'),tap:({play})=>play('tap'),creak:({play})=>play('creak'),win:({play})=>play('win'),rip:({play})=>play('rip'),plane:({play})=>play('plane'),chime:({play})=>play('chime'),whirr:({play})=>play('whirr'),clunk:({play})=>play('clunk')
};
const NOISES=Object.keys(SOUNDS);
return {NOISES,Noise}});
def('chaos/overlay.js',()=>{
const {h}=$('dom.js');
class Overlay{
constructor(app){
this.app=app;this.box=h('div',{id:'mayhem','aria-hidden':'true'},this.mood=h('div',{class:'mood'}),this.scan=h('div',{class:'scan'}),this.bubbles=h('div',{class:'bubbles'}),this.memes=h('div',{class:'memes'}),this.errs=h('div',{class:'errs'}),this.shouts=h('div',{class:'shouts'}));
app.ui.root.prepend(this.box);this.queue=[];this.now=null;this.talk=new Map();this.timers=new Set();
}
later(ms,f){const t=setTimeout(()=>{this.timers.delete(t);f()},ms);this.timers.add(t);return t}
shout(text,{tone='',time=2.6,small=''}={}){if(this.now&&this.now.text===text||this.queue.some(q=>q.text===text))return;this.queue.push({text,tone,time,small});while(this.queue.length>2)this.queue.shift();if(!this.now)this.nextShout()}
nextShout(){
const q=this.now=this.queue.shift()||null;this.shouts.replaceChildren();if(!q)return;const e=h('div',{class:'shout '+q.tone},q.small?h('small',{},q.small):null,h('b',{},q.text));this.shouts.append(e);
this.later(q.time*1000-260,()=>e.classList.add('off'));this.later(q.time*1000,()=>this.nextShout());
}
meme(text,{aiming=false}={}){
const [l,t,r,b]=this.app.ui.area(),w=innerWidth-l-r,H=innerHeight-t-b,left=Math.random()<.5,x=aiming?(left?.02+Math.random()*.1:.72+Math.random()*.1):.06+Math.random()*.6,y=aiming?.16+Math.random()*.16:.2+Math.random()*.42,e=h('div',{class:'meme m'+(1+Math.floor(Math.random()*4)),css:`left:${(l+x*w).toFixed(0)}px;top:${(t+y*H).toFixed(0)}px;--tilt:${(Math.random()*14-7).toFixed(1)}deg`},text);
while(this.memes.childElementCount>3)this.memes.firstChild.remove();this.memes.append(e);this.later(1900,()=>e.remove());
}
error([title,text,button],{time=3.4}={}){
const left=Math.random()<.5,e=h('div',{class:'err',css:`${left?'left':'right'}:${(3+Math.random()*9).toFixed(1)}%;top:${(24+Math.random()*26).toFixed(1)}%`},h('div',{class:'bar'},h('span',{},title),h('i',{},'×')),h('p',{},h('u',{},'!'),text),h('span',{class:'ok'},button));
while(this.errs.childElementCount>2)this.errs.firstChild.remove();this.errs.append(e);this.later(time*1000,()=>e.remove());
}
bubble(key,text,x,y,tone=''){
let b=this.talk.get(key);if(!b){b={e:h('div',{class:'bubble '+tone})};this.talk.set(key,b);this.bubbles.append(b.e)}if(b.text!==text){b.text=text;b.e.textContent=text;b.w=0}if(!b.w){b.w=b.e.offsetWidth;b.h=b.e.offsetHeight}
b.seen=true;const [l,t,r]=this.app.ui.area();let X=Math.max(l+b.w/2+8,Math.min(innerWidth-r-b.w/2-8,x));const Y=Math.max(t+b.h+(this.now?118:14),Math.min(innerHeight-120,y)),off=Y-y>16?b.w/2+Math.min(90,40+Y-y):0;if(off)X+=X+off+b.w/2<innerWidth-r-8?off:-off;b.e.style.transform=`translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-100%)`;
}
sweep(){for(const [k,b] of this.talk){if(!b.seen){b.e.remove();this.talk.delete(k)}b.seen=false}}
tone(name,k=1){if(name!==this.toned){this.toned=name;this.mood.className='mood '+(name||'')}const o=name?k.toFixed(2):'0';if(o!==this.toneK){this.toneK=o;this.mood.style.opacity=o}}
lines(on){if(on!==this.lined){this.lined=on;this.scan.classList.toggle('on',on)}}
clear(){for(const t of this.timers)clearTimeout(t);this.timers.clear();this.queue.length=0;this.now=null;this.talk.clear();for(const e of [this.bubbles,this.memes,this.errs,this.shouts])e.replaceChildren();this.tone('');this.lines(false)}
free(){this.clear();this.box.remove()}
}
return {Overlay}});
def('chaos/ground.js',()=>{
const {clamp,Q,M4}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {HX,HZ,R,nearestFree,free}=$('table.js');
const {QUALITY}=$('data.js');
const {POTTED}=$('physics.js');
const {Stuff,Swarm,FL}=$('chaos/stuff.js');
const {Noise}=$('chaos/noise.js');
const {Overlay}=$('chaos/overlay.js');
const UP=[0,0,0,1],yawQ=a=>Q.axis(0,1,0,a);
class Ground{
constructor(mode){
this.mode=mode;const app=this.app=mode.app;this.v=app.view;this.bits=app.bits;this.stuff=new Stuff(app);this.swarm=new Swarm(this.most);this.noise=new Noise(app.sound,()=>this.set.sounds);this.over=new Overlay(app);
this.lift=new Float32Array(48);this.sways=new Float32Array(16);this.joltT=9;this.joltK=0;this.reset();
}
get set(){return this.app.more.chaos}
get level(){return this.set.level}
get most(){return Math.round((QUALITY[this.v.level]||QUALITY.mid).particles*this.set.particles*.9)}
get calm(){return !this.app.cam.motion}
get map(){return this.app.room.id}
get aiming(){return this.mode.mine&&this.mode.play.aiming}
people(n,least=3){const q=(QUALITY[this.v.level]||QUALITY.mid).crowd;return this.set.npcs?Math.max(least,Math.round(n*Math.min(1.4,q*(.3+.7*this.set.crowd)*(.65+.35*this.level)))):0}
bitsOf(n){return Math.max(4,Math.round(n*this.set.particles*Math.min(1.3,(QUALITY[this.v.level]||QUALITY.mid).particles/420)))}
chance(k){return Math.random()<k}
pick(l){return l[Math.floor(Math.random()*l.length)]}
rnd(a,b){return a+Math.random()*(b-a)}
get box(){const w=this.v.look().walls||this.v.look().box;return {x0:Math.max(-6.5,w[0][0]),x1:Math.min(6.5,w[1][0]),z0:Math.max(-6,w[0][2]),z1:Math.min(6,w[1][2]),top:Math.min(3.6,w[1][1])}}
side(need=1.6){
const b=this.box,e=this.v.eye,t=this.app.cam.now.t,l=Math.hypot(t[0]-e[0],t[2]-e[2])||1,lx=(t[0]-e[0])/l,lz=(t[2]-e[2])/l;let best=null,top=-9;
for(const [nx,nz] of [[0,-1],[0,1],[1,0],[-1,0]]){const half=nx?EX:EZ,wall=nx>0?b.x1:nx<0?-b.x0:nz>0?b.z1:-b.z0,deep=wall-half,from=nx?b.z0:b.x0,to=nx?b.z1:b.x1,k=nx*lx+nz*lz+Math.min(0,deep-need)*.9+(nz?.12:0);if(k>top){top=k;best={nx,nz,half,deep,from,to,wide:to-from}}}
const s=best;s.tx=s.nz?1:0;s.tz=s.nx?1:0;s.yaw=Math.atan2(-s.nx,-s.nz);s.at=(out,along=0)=>{const a=clamp(along,s.from+.25,s.to-.25);return [s.nx*(s.half+out)+s.tx*a,s.nz*(s.half+out)+s.tz*a]};s.along=Math.atan2(s.tx,s.tz);return s;
}
ring(u,gap=.75){
const b=this.box,X=Math.min(EX+gap,Math.min(b.x1,-b.x0)-.15),Z=Math.min(EZ+gap,Math.min(b.z1,-b.z0)-.15),r=Math.min(.7,Math.min(X,Z)*.6),a=2*(X-r),c=2*(Z-r),q=Math.PI/2*r,L=2*a+2*c+4*q;let d=((u%1)+1)%1*L;
for(const [l,f] of [[a,t=>[-X+r+t,Z,Math.PI/2]],[q,t=>{const g=t/r;return [X-r+Math.sin(g)*r,Z-r+Math.cos(g)*r,Math.PI/2+g]}],[c,t=>[X,Z-r-t,Math.PI]],[q,t=>{const g=t/r;return [X-r+Math.cos(g)*r,-Z+r-Math.sin(g)*r,Math.PI+g]}],[a,t=>[X-r-t,-Z,-Math.PI/2]],[q,t=>{const g=t/r;return [-X+r-Math.sin(g)*r,-Z+r-Math.cos(g)*r,-Math.PI/2+g]}],[c,t=>[-X,-Z+r+t,0]],[q,t=>{const g=t/r;return [-X+r-Math.cos(g)*r,Z-r+Math.sin(g)*r,g]}]]){if(d<=l){const o=f(d);o.long=L;return o}d-=l}return [-X+r,Z,Math.PI/2];
}
spot(){const b=this.box,e=this.v.eye;for(let i=0;i<40;i++){const x=this.rnd(b.x0+.3,b.x1-.3),z=this.rnd(b.z0+.3,b.z1-.3);if((Math.abs(x)>EX+.45||Math.abs(z)>EZ+.45)&&(i>30||Math.hypot(x-e[0],z-e[2])>1.7&&this.stuff.clear(x-e[0],z-e[2],FL+2)>=1))return [x,z]}return [b.x0+.4,b.z0+.4]}
onTable(x,z){return Math.abs(x)<EX&&Math.abs(z)<EZ}
hot(x,z){return Math.abs(x)<EX-.13&&Math.abs(z)<EZ-.13?0:this.onTable(x,z)?RAIL_TOP:FL}
sfx(name,o){this.noise.play(name,o)}
shout(text,o){if(text)this.over.shout(text,o)}
bubble(key,text,[x,y,z],tone){const p=this.v.spot(x,y,z);if(p[2]>0&&text)this.over.bubble(key,text,p[0],p[1],tone)}
shake(k){if(this.set.shake>0)this.app.cam.rumble=Math.min(1,(this.app.cam.rumble||0)+k*this.set.shake);if(k>.5)this.app.cam.hit(.4*this.set.shake)}
jolt(k){if(k>this.joltK*(1-this.joltT)){this.joltK=k;this.joltT=0}}
dust(x,y,z,n=12,c=[.72,.68,.62,.5],k=1){n=this.bitsOf(n);for(let i=0;i<n;i++)this.bits.add(x+(Math.random()-.5)*.3*k,y+Math.random()*.1*k,z+(Math.random()-.5)*.3*k,(Math.random()-.5)*1.6*k,Math.random()*.9*k,(Math.random()-.5)*1.6*k,c,{life:.9+Math.random()*1.1,size:.06*k+Math.random()*.08*k,grow:.24*k,drag:2.2})}
sparkle(x,y,z,n=14,c=[1,.8,.4,1],k=1){this.bits.sparks(x,y,z,this.bitsOf(n),c,k)}
poof(x,y,z,k=1,colors=null){this.bits.ring(x,y,z,.7*k,[1,.8,.45,.8],.5);this.dust(x,y,z,14,[.95,.72,.42,.55],k);this.dust(x,y+.1,z,10,[.3,.28,.3,.5],k*1.2);if(colors)this.bits.confetti(x,y,z,this.bitsOf(40),.9*k,colors);this.sfx('blast',{k:.7*k,x,z});this.shake(.5*k)}
party(x,y,z,n=90){this.bits.confetti(x,y,z,this.bitsOf(n),1.1,[[1,.25,.5],[.2,.7,1],[1,.8,.2],[.4,1,.5],[.75,.4,1]])}
fly(kind,n,at,o){this.swarm.most=this.most;this.swarm.burst(kind,this.bitsOf(n),at,o)}
reset(){this.sway=null;this.twins=[];this.rooms=[];this.dim=1;this.slow=1;this.focus=null;this.mood='';this.moodK=1;this.vhs=false;this.hue=null;this.lift.fill(0);this.hidden=0;this.skin=null}
table(x,y,z,q=UP,s=1){this.sway=M4.set(this.sways,x,y,z,q,s,s,s)}
twin(x,y,z,q=UP,s=1){this.twins.push(M4.set(new Float32Array(16),x,y,z,q,s,s,s))}
copies(d,n){const m=this.twins[0],s=this.sim;if(m)for(let i=0;i<16&&n<40;i++)if(s.on(i)){const p=M4.point(m,[s.x[i],s.y[i],s.z[i]]),o=n++*12,k=Math.hypot(m[4],m[5],m[6]);d.set([p[0],p[1],p[2],s.r[i]*k,s.q[i*4],s.q[i*4+1],s.q[i*4+2],s.q[i*4+3],i,1,1,0],o)}return n}
look(x,y,z,dist=3.9,pitch=.34){this.focus={at:[x,y,z],dist,pitch}}
move(i,x,y,z){const l=this.lift,k=i*3;l[k]+=x;l[k+1]+=y;l[k+2]+=z}
get sim(){return this.mode.play.sim}
onCloth(){const s=this.sim,o=[];for(let i=0;i<16;i++)if(s.on(i))o.push(i);return o}
xz(i){return [this.sim.x[i],this.sim.z[i]]}
loose(n){const l=this.onCloth().filter(i=>i&&i!==8),low=l.filter(i=>i<8),high=l.filter(i=>i>8),mix1=[...low.slice(1),...high.slice(1)].sort(()=>Math.random()-.5);return mix1.slice(0,n)}
pot(ids){const y=this.mode.play,m=this.mode.match;for(const i of ids){y.sim.take(i);y.sim.state[i]=POTTED;y.rolled.push({id:i,t:y.clock});if(!m.down.includes(i))m.down.push(i)}y.tick.sync();this.mode.changed()}
place(i,x,z){const s=this.sim;s.take(i);const r=s.r[i];if(!free(s,x,z,{r}))[x,z]=nearestFree(s,clamp(x,-HX+r*2,HX-r*2),clamp(z,-HZ+r*2,HZ-r*2),{r});this.mode.play.put(i,x,z);return [x,z]}
freePlace(){const s=this.sim;for(let i=0;i<80;i++){const x=this.rnd(-HX+.12,HX-.12),z=this.rnd(-HZ+.12,HZ-.12);if(free(s,x,z,{r:R*1.15}))return [x,z]}return nearestFree(s,0,0,{r:R})}
get free(){return !this.mode.play.sim.busy&&this.mode.play.phase==='off'}
step(dt){
this.joltT+=dt;if(this.joltK&&this.joltT<1.1){const k=this.joltK,s=this.sim;for(let i=0;i<16;i++)if(s.on(i)){const a=this.joltT*(7+i%5*.6)-i*.05,h=a>0?Math.abs(Math.sin(a))*Math.exp(-this.joltT*4.2)*k:0;this.lift[i*3+1]+=h}}else this.joltK=0;
this.swarm.dt=dt;this.swarm.step(dt,this.pull||null);this.pull=null;
}
clear(){this.swarm.clear();this.over.clear();this.joltK=0;this.reset();this.v.dim=1;this.app.cam.rumble=0}
free2(){this.clear();this.stuff.free();this.over.free()}
}
return {Ground,UP,yawQ}});
def('chaos/street.js',()=>{
const {clamp,mix,Q,TAU,smooth}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {HX,HZ}=$('table.js');
const {DO}=$('crowd.js');
const {concorde}=$('roomkit.js');
const {FL}=$('chaos/stuff.js');
const {yawQ}=$('chaos/ground.js');
const PAINT=[[.9,.16,.14],[.15,.42,.9],[.98,.76,.1],[.2,.7,.35],[.95,.95,.95],[.6,.25,.75],[.98,.5,.12]],ease=t=>1-(1-t)**3;
const walk=(path,t)=>{if(t<=path[0][0])return [path[0][1],path[0][2],0,false];for(let i=1;i<path.length;i++)if(t<path[i][0]){const a=path[i-1],b=path[i],k=(t-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],k),mix(a[2],b[2],k),Math.atan2(b[1]-a[1],b[2]-a[2]),Math.hypot(b[1]-a[1],b[2]-a[2])>.05]}const l=path[path.length-1],p=path[path.length-2];return [l[1],l[2],Math.atan2(l[1]-p[1],l[2]-p[2]),false]};
const scared=(c,n,[x0,z0],T)=>{const l=[];for(let i=0;i<n;i++){const [x,z]=c.spot(),a=Math.atan2(x-x0,z-z0),b=c.box;l.push({x,z,a,tx:clamp(x+Math.sin(a)*1.6,b.x0+.2,b.x1-.2),tz:clamp(z+Math.cos(a)*1.6,b.z0+.2,b.z1-.2),p:Math.random(),d:Math.random()*.5})}return (st,t)=>{for(const p of l){const k=smooth(.3+p.d,1.3+p.d,t),out=smooth(T-.8,T,t);if(out>=1)continue;st.person(mix(p.x,p.tx,k),FL,mix(p.z,p.tz,k),k<.02||k>.98?p.a+Math.PI:p.a,k>.02&&k<.98?DO.run:t<.3?DO.stand:DO.film,p.p,{s:1-out})}}};
const street={
car(c){
const s=c.side(2.6),st=c.stuff,paint=c.pick(PAINT),head=s.deep>2.4,z0=c.rnd(-.5,.5),from=s.at(s.deep+1.6,z0+1),stop=s.at(Math.min(1.45,s.deep-.5),z0-.35),hole=s.at(s.deep-.04,z0+.9),run=scared(c,c.people(10),stop,9),ring=c.rnd(0,1);let hit=false,rest=false,out=false,driver=null;c.sfx('rumble',{x:hole[0],z:hole[1]});
const at=t=>{const k=ease(clamp((t-.55)/1.05,0,1)),b=smooth(7.3,8.5,t),q=k*(1-b);return [mix(from[0],stop[0],q),mix(from[1],stop[1],q),s.yaw+smooth(.35,1,k)*1.05*(1-b)]};
return {
step(dt,t){
c.look(stop[0],-.35,stop[1],4.4,.3);if(t<.5)c.shake(.9*dt*3);
if(!hit&&t>.5){hit=true;c.sfx('crash',{x:hole[0],z:hole[1]});c.sfx('screech',{x:stop[0],z:stop[1]});c.shake(1);c.jolt(.07);c.dust(hole[0],FL+.9,hole[1],34,[.75,.6,.5,.55],2);c.fly('brick',46,[hole[0],FL+1,hole[1]],{up:2.4,out:1.6,spread:1.4,dir:[-s.nx*3.4,0,-s.nz*3.4],size:1,r:.05,life:6});
for(const [kind,n] of [['chair',5],['crate',3],['bag',2]])c.fly(kind,n,[stop[0],FL+.5,stop[1]],{up:3.4,out:3.2,spread:.8,size:.8,r:.16,life:7,c:c.pick(PAINT),spin:5})}
if(!rest&&t>1.6){rest=true;c.sfx('clunk');c.sfx('honk',{d:1.1,x:stop[0],z:stop[1]});c.jolt(.03)}
if(t>7.3&&t<8.4)c.sfx('motor',{gap:.3,f:70,x:stop[0],z:stop[1]});if(!out&&t>8.5){out=true;c.poof(hole[0],FL+1,hole[1],.8)}
},
draw(v,t){
const [x,z,y]=at(t),open=t<.5?0:t<8.5?1:1-smooth(8.5,9,t);if(open>0)st.one('hole',hole[0],FL+.85,hole[1],yawQ(s.yaw),1.3*open);if(t>.5)st.put('car',x,FL+Math.abs(Math.sin(t*23))*.012*(1-smooth(1.2,1.8,t)),z,{yaw:y,s:.64,c:paint});
if(t>2.3&&t<7.2){if(!driver){const e=c.spot();driver=[[2.3,stop[0]+s.tx*.9,stop[1]+s.tz*.9],[3.4,stop[0]+s.tx*1.3,stop[1]+s.tz*1.3],[7.2,e[0],e[1]]]}const [a,b,w,m]=walk(driver,t);st.person(a,FL,b,w,m?DO.walk:DO.stand,.31,{kind:'suit',c:[.2,.22,.3],s:smooth(2.3,2.7,t)*smooth(7.2,6.8,t)+.001});if(t<5.4)c.bubble('driver',t<3.9?'I parked.':'Do not touch my car.',[a,FL+1.95,b])}
run(st,t);
}};
},
cart(c){return race(c,1,.74,['MILK! WHERE IS THE MILK?','SORRY! NO BRAKES!'])},
cartrace(c){return race(c,4,.6,['LAST ONE PAYS!','MY WHEEL SQUEAKS!'])},
traffic(c){
const st=c.stuff,lanes=[-.44,-.15,.15,.44].map((z,i)=>({z:z*HZ/.56,d:i%2?1:-1})),n=Math.min(16,Math.max(6,c.bitsOf(13))),cars=Array.from({length:n},(_,i)=>({l:lanes[i%4],x:-HX-.15-Math.floor(i/4)*.36-Math.random()*.12,v:0,c:c.pick(PAINT),s:.052+Math.random()*.012,h:0}));let beep=1;
return {
step(dt,t,k){
beep-=dt;if(beep<0){beep=.5+Math.random()*.9;c.sfx('honk',{f:520+Math.random()*420,d:.12,k:.45})}const s=c.sim,away=t>c.rnd(10.6,10.7);
for(const a of cars){let stop=false;for(let i=0;i<16;i++)if(s.on(i)){const dx=(s.x[i]-a.x*a.l.d)*a.l.d,dz=Math.abs(s.z[i]-a.l.z);if(dx>0&&dx<.2&&dz<.055)stop=true;if(Math.abs(dx)<.1&&dz<.05&&Math.hypot(s.vx[i],s.vz[i])>.3&&!a.h){a.h=.01;c.sfx('boing',{f:420,k:.6,x:a.x,z:a.l.z})}}
for(const b of cars)if(b!==a&&b.l===a.l&&b.x>a.x&&b.x-a.x<.27)stop=true;a.v=mix(a.v,stop&&!away?0:.42,1-Math.exp(-7*dt));a.x+=a.v*dt*(away?3:1);if(a.h){a.h+=dt*1.7;if(a.h>1)a.h=0}if(a.x>HX+.2&&!away&&k<.7)a.x=-HX-.2-Math.random()*.3}
},
draw(v,t){const f=v.flats;for(const z of [-.3,0,.3])for(let i=0;i<9;i++){const x=-HX+.14+i*.28;f.line(x,z*HZ/.56,x+.11,z*HZ/.56,.006,[255,244,190],.34*smooth(0,.6,t)*smooth(13,12.2,t))}
for(const a of cars){const x=a.x*a.l.d,over=Math.abs(x)>HX?RAIL_TOP:0,j=a.h?Math.sin(a.h*Math.PI)*.16:0;if(Math.abs(x)<EX+.06)st.put('car',x,over+j,a.l.z,{yaw:a.l.d*Math.PI/2,rx:a.h*TAU,s:a.s*smooth(EX+.06,EX-.04,Math.abs(x)),c:a.c})}}
};
},
heli(c,run){
const st=c.stuff,T=run.time,top=c.box.top,e=c.v.eye,dir=e[0]>0?-1:1,up=Math.min(.95,Math.max(.45,top-1.7));let turn=0,said=false;
const fly=t=>{const k=smooth(1.5,2.9,t)*smooth(T-.9,T-2.2,t);return {y:up*k,a:k*(Math.sin(t*1.7)*.16),b:k*Math.sin(t*2.3+1)*.07,x:k*Math.sin(t*1.1)*.28}};
return {
step(dt,t){c.sfx('rotor',{gap:.33,k:.75});c.look(0,.75,0,5.2,.26);const f=fly(t);if(f.y>.002)c.table(f.x,f.y,0,Q.mul(yawQ(f.a),Q.axis(0,0,1,f.b)));turn+=dt*23;if(t>1.4&&!said){said=true;c.shake(.5);c.sfx('creak')}if(Math.random()<dt*14)c.dust(c.rnd(-2,2),FL+.05,c.rnd(-1.4,1.4),2,[.8,.8,.78,.25],.8);if(t>T-.9&&run.down!==true){run.down=true;c.sfx('drop',{k:.6});c.shake(.6);c.jolt(.03)}},
draw(v,t){
const come=smooth(0,1.3,t),go=smooth(T-.8,T+.2,t),f=fly(t),x=f.x+mix(-dir*5,0,come)+dir*6*go,y=1.25+f.y+mix(.8,0,come)+1.4*go,tilt=(1-come)*.3-go*.35;st.one('heli',x,y,0,Q.mul(yawQ(dir*Math.PI/2),Q.axis(1,0,0,tilt)),.62);st.one('rotor',x,y+.66,0,Q.mul(yawQ(c.calm?0:turn),Q.axis(0,0,1,0)),.62);
if(t>1.1&&t<T-.6)for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const p=Q.spin(Q.mul(yawQ(f.a),Q.axis(0,0,1,f.b)),[a*(EX-.05),RAIL_TOP,b*(EZ-.05)]),k=smooth(1.1,1.5,t);st.span('cable',[x+a*.16,y-.3,b*.2],[mix(x+a*.16,p[0]+f.x,k),mix(y-.3,p[1]+f.y,k),mix(b*.2,p[2],k)],.022)}
st.person(x-dir*.1,y-.62,0,dir*Math.PI/2,DO.sit,.4,{s:.5,c:[1,.55,.1]});
}};
},
luggage(c){
const st=c.stuff,n=4,start=Math.random();let u=start;
return {
step(dt,t){u+=dt*.085;c.sfx('motor',{gap:.34,f:48,k:.5});if(Math.random()<dt*.9){const p=c.ring(u-.1,.95);c.swarm.add('bag',p[0],FL+.9,p[1],c.rnd(-.8,.8),2.4,c.rnd(-.8,.8),{size:.8,r:.16,c:c.pick(PAINT),life:4});c.sfx('boing',{f:150,k:.5})}},
draw(v,t){const show=smooth(0,.6,t)*smooth(10,9.4,t)+.001;for(let i=0;i<=n;i++){const p=c.ring(u-i*.105,.95);st.one(i?'flat':'tug',p[0],FL,p[1],yawQ(p[2]),.62*show);if(i)for(let k=0;k<3;k++){const o=(k-1)*.3;st.put('bag',p[0]+Math.sin(p[2])*o,FL+.18*show,p[1]+Math.cos(p[2])*o,{yaw:p[2]+k,s:.72*show,c:PAINT[(i*3+k)%7]})}else st.person(p[0]-Math.sin(p[2])*.2,FL+.05,p[1]-Math.cos(p[2])*.2,p[2],DO.sit,.2,{c:[1,.6,.1],s:.8*show})}}
};
},
miniplane(c){
const st=c.stuff,l=Array.from({length:6},(_,i)=>({d:i*.9,c:PAINT[i],r:.95+i*.11,y:.42+(i%3)*.17}));
return {
step(dt,t){c.sfx('plane',{gap:2.1,k:.35})},
draw(v,t){for(const p of l){const a=t-p.d;if(a<0)continue;const run=clamp(a/1.2,0,1),k=a-1.2;let x,y,z,w,b=0;if(run<1){x=-HX+.15+run*run*1.9;y=.04+smooth(.55,1,run)*.1;z=0;w=Math.PI/2}else{const g=k*1.05,e=smooth(0,1.5,k);x=mix(HX-.3+k*1.4,Math.cos(g-.3)*p.r*1.25,e);z=mix(0,Math.sin(g-.3)*p.r*.85,e);y=.14+(p.y-.14)*smooth(0,1.6,k)+smooth(8,9.6,t)*1.4;w=mix(Math.PI/2,-g+.3,e);b=.45*e}st.put('jet',x,y,z,{yaw:w,rz:b,s:.26,c:p.c})}v.flats.line(-HX+.1,0,HX-.1,0,.012,[255,255,255],.3*smooth(0,.5,t)*smooth(7,6,t))}
};
},
carrooms(c){
const s=c.side(1.2),st=c.stuff,a=s.at(Math.min(1.5,Math.max(.9,s.deep-.7)),s.from),b=s.at(Math.min(1.5,Math.max(.9,s.deep-.7)),s.to),paint=c.pick(PAINT),go=[[.5,1.9,1],[2.9,4.3,-1],[5.2,6.4,1]];let n=0;
const at=t=>{for(const [x,y,d] of go)if(t>=x&&t<=y){const k=(t-x)/(y-x)*1.5-.25;return [d>0?k:1-k,d]}return null};
return {
step(dt,t){c.look((a[0]+b[0])/2,-.3,(a[1]+b[1])/2,4.3,.3);for(let i=0;i<3;i++)for(const [j,w] of [[0,.24],[1,1.12]])if(n===i*2+j&&t>go[i][0]+w){n++;const p=(go[i][2]>0)===(j===0)?a:b;c.sfx('crash',{x:p[0],z:p[1],k:.8});c.shake(.7);c.dust(p[0],FL+.8,p[1],22,[.85,.78,.5,.5],1.6);c.fly('brick',18,[p[0],FL+.9,p[1]],{up:2,out:1.8,spread:1,size:1,r:.05,life:4,c:[1,.95,.6]});c.jolt(.03)}if(at(t))c.sfx('motor',{gap:.28,f:84})},
draw(v,t){for(const [p,d] of [[a,1],[b,-1]])if(n>0)st.one('hole',p[0],FL+.8,p[1],yawQ(s.along+(d>0?0:Math.PI)),1.15*Math.min(1,smooth(7,6.5,t)));const k=at(t);if(k)st.put('car',mix(a[0],b[0],k[0]),FL,mix(a[1],b[1],k[0]),{yaw:s.along+(k[1]>0?0:Math.PI),s:.6,c:paint})}
};
},
tinycar(c){
const st=c.stuff,y=FL+.745,x0=-4.2,x1=-1.1,z=-4.55;let skid=false;
return {step(dt,t){c.look((x0+x1)/2,-.1,z,3.2,.3);c.sfx('motor',{gap:.24,f:190,k:.35});if(!skid&&t>4.4){skid=true;c.sfx('screech',{k:.4});c.sfx('honk',{f:900,d:.2,k:.5})}},
draw(v,t){const k=t<4.4?smooth(0,4.4,t):t<5.4?1:1-smooth(5.4,8.6,t),back=t>=5.4;st.put('car',mix(x0,x1,k),y+Math.abs(Math.sin(t*31))*.004,z+Math.sin(t*3)*.05,{yaw:(back?-1:1)*Math.PI/2+(t>4.4&&t<5.4?smooth(4.4,5.4,t)*Math.PI:0),s:.075,c:[1,.2,.2]});if(t>4.5&&t<7)c.bubble('tinycar','beep beep. meeting in five.',[mix(x0,x1,k),y+.25,z])}};
},
couch(c){
const s=c.side(1.6),st=c.stuff,out=Math.min(1.25,s.deep-.4);let n=0;
return {step(dt,t){const p=s.at(out,-.1);c.look(p[0],-.3,p[1],4.1,.3);if(t>1.2+n*.9&&n<5){n++;c.sfx('clunk');c.shake(.35);c.jolt(.018);c.dust(p[0],FL+.4,p[1],8);if(n===5){c.sfx('crash',{k:.7});c.fly('chair',5,[p[0],FL+.6,p[1]],{up:3,out:2.6,size:.8,r:.16,life:4,c:c.pick(PAINT)})}}},
draw(v,t){const k=clamp((t-.2)/1,0,1),q=smooth(5.8,7.4,t),a=mix(-2.6,0,k)+q*3,j=t>1.2&&t<5.8?Math.sin(t*7)*.16:0,p=s.at(out,a),e=s.along;st.one('door',...[s.at(out,.55)].flatMap(w=>[w[0],FL,w[1]]),yawQ(e),smooth(0,.4,t)*smooth(8,7.5,t)+.001);st.put('sofa',p[0],FL+.62,p[1],{yaw:e+Math.PI/2+j,rz:j*1.4,s:.85,c:[.75,.3,.25]});for(const o of [-.85,.85]){const w=s.at(out,a+o);st.person(w[0],FL,w[1],e+(o>0?Math.PI:0),DO.carry,o>0?.2:.7,{s:.95})}if(t>1.6&&t<5.6)c.bubble('couch',Math.floor(t*1.2)%2?'PIVOT!':'IT FIT IN THE STORE!',[p[0],FL+2.1,p[1]])}};
},
chase(c){
const st=c.stuff,n=Math.min(26,c.people(16,5)),l=Array.from({length:n},(_,i)=>({u:.05+i*.011+Math.random()*.01,o:c.rnd(-.25,.25),p:Math.random()}));let u=Math.random(),spin=0;const r=.44;
return {
step(dt){u+=dt*.125;spin+=dt*.125*9/r;const q=c.ring(u+.04,.72);c.look(q[0]*.75,-.15,q[1]*.75,4.6,.36);c.sfx('feet',{gap:.35});c.sfx('rumble',{gap:.9,k:.5});c.shake(dt*.8);if(Math.random()<dt*.6)c.jolt(.012)},
more(d,i){const p=c.ring(u,.72),q=Q.mul(yawQ(p[2]),Q.axis(1,0,0,spin)),o=i*12;if(i>=40)return i;d[o]=p[0];d[o+1]=FL+r;d[o+2]=p[1];d[o+3]=r;d[o+4]=q[0];d[o+5]=q[1];d[o+6]=q[2];d[o+7]=q[3];d[o+8]=8;d[o+9]=1;d[o+10]=1;d[o+11]=0;return i+1},
draw(v,t){const s=smooth(0,.5,t)*smooth(9,8.4,t)+.001;for(const a of l){const p=c.ring(u+a.u,.72+a.o);st.person(p[0],FL,p[1],p[2],DO.run,a.p,{s:s*.95})}}
};
},
concorde(c){
const st=c.stuff,home=[1.15,1.19,-3.65];let roar=0;
return {
step(dt,t){c.look(0,.7,-1.2,4.6,.2);roar-=dt;if(roar<0){roar=1.6;c.sfx('plane',{k:.8})}c.shake(dt*1.4*smooth(1,3,t)*smooth(10.5,8,t))},
draw(v,t){const k=smooth(1,4,t)*smooth(10.4,8,t),s=mix(.55,5.2,k),x=mix(home[0],Math.sin(t*.9)*.5,k),y=mix(home[1],1.05+Math.sin(t*2)*.08,k),z=mix(home[2],-.55,k);c.stuff.used.add('concorde');v.thing('chaos concorde',()=>v.build(m=>concorde(m,1)),x,y,z,Q.mul(Q.axis(0,1,0,.15*Math.sin(t*.6)*k),Q.axis(1,0,0,.1*Math.sin(t*1.3)*k)),s);for(const o of [-.11,.11])if(k>.05)v.halo(x+s*.47,y-.02*s,z+o*s,.5*k,[1,.6,.25],.7)}
};
}
};
function race(c,n,speed,words){
const st=c.stuff,l=Array.from({length:n},(_,i)=>({u:Math.random()*.05+i*.16,v:speed*(.9+Math.random()*.25),g:.55+i*.16%.5,p:Math.random(),w:0}));let fall=.6;c.sfx('whoosh');
return {
step(dt,t,k){fall-=dt;for(const a of l){const p=c.ring(a.u,a.g);a.u+=a.v*dt*3.1/p.long*smooth(0,.7,t);a.w=p}c.sfx('rattle',{gap:.42,k:.6});if(fall<0){fall=.35;const p=c.pick(l).w,w=p[2]+Math.PI;c.swarm.add(c.pick(['crate','cone','ball','cup']),p[0],FL+.9,p[1],Math.sin(w)*.8+c.rnd(-.6,.6),2.2,Math.cos(w)*.8+c.rnd(-.6,.6),{size:c.pick([.16,.2]),r:.05,life:4,c:c.pick(PAINT)})}if(k>.93&&!this.end1){this.end1=true;const p=l[0].w;c.sfx('crash',{k:.6});c.poof(p[0],FL+.5,p[1],.7);c.shake(.4)}},
draw(v,t){const s=smooth(0,.4,t);for(const [i,a] of l.entries()){const p=a.w;if(!p)continue;const b=p[2],x=p[0],z=p[1];st.put('cart',x,FL,z,{yaw:b,rz:Math.sin(t*9+i)*.05,s:s*1.05});st.person(x,FL+.34,z,b,i%2?DO.cheer:DO.sit,a.p,{s:.72*s});if(n>1||i===0&&t>3){const q=[x-Math.sin(b)*.62,z-Math.cos(b)*.62];st.person(q[0],FL,q[1],b,DO.run,1-a.p,{s:s*.95})}}const p=l[0].w;if(p&&t>1&&t<4.2)c.bubble('cart',words[t<2.6?0:1],[p[0],FL+1.9,p[1]])}
};
}
return {PAINT,scared,street,walk}});
def('chaos/people.js',()=>{
const {clamp,mix,Q,TAU,smooth}=$('math.js');
const {EX,EZ}=$('model.js');
const {DO}=$('crowd.js');
const {SPEECH}=$('chaos/config.js');
const {FL,RAINBOW}=$('chaos/stuff.js');
const {yawQ}=$('chaos/ground.js');
const {walk,scared,PAINT}=$('chaos/street.js');
class Dolls{
constructor(c){this.c=c;this.l=[]}
throw(x,z,vx,vy,vz,o={}){this.l.push({x,y:FL+.1,z,vx,vy,vz,rx:0,yaw:Math.atan2(vx,vz),p:Math.random(),t:0,down:-1,...o})}
step(dt){for(const d of this.l){d.t+=dt;if(d.down<0){d.vy-=7.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.rx+=dt*7;const low=this.c.onTable(d.x,d.z)?.06:FL;if(d.y<low&&d.vy<0){if(low>FL){d.y=low;d.vy=2.2;d.vx*=1.2;d.vz*=1.2;this.c.jolt(.012)}else{d.y=FL;d.down=0;this.c.dust(d.x,FL+.05,d.z,4);this.c.sfx('tap',{gap:.1})}}}else d.down+=dt}}
draw(st){for(const d of this.l){if(d.down<0)st.person(d.x,d.y+.3,d.z,d.yaw,DO.bones,d.p,{rx:d.rx});else{const k=smooth(.7,1.3,d.down),w=Math.max(0,d.down-1.4),s=smooth(4.2,3.4,d.down);if(s>0)st.person(d.x+Math.sin(d.yaw)*w*.9,d.y+.12*(1-k),d.z+Math.cos(d.yaw)*w*.9,d.yaw,w?DO.walk:DO.stand,d.p,{rx:-Math.PI/2*(1-k),s})}}}
}
function mob(c,n,T,{acts,face=true,keep=.42,words=null,clear=null,size=1}={}){
const close=(x,z)=>{if(!clear)return false;const k=clamp((x*clear[0]+z*clear[1])/(clear[0]**2+clear[1]**2),0,1.3);return Math.hypot(x-clear[0]*k,z-clear[1]*k)<1.15};
const b=c.box,N=c.people(n),l=[];for(let i=0;i<N;i++){let x,z,k=0;do{x=c.rnd(b.x0+.15,b.x1-.15);z=c.rnd(b.z0+.15,b.z1-.15)}while((Math.abs(x)<EX+keep&&Math.abs(z)<EZ+keep||close(x,z))&&++k<40);if(k>=40)continue;const e=Math.random()<.5,fx=e?(x<0?b.x0-.3:b.x1+.3):x+c.rnd(-1,1),fz=e?z+c.rnd(-1,1):z<0?b.z0-.3:b.z1+.3;l.push({x,z,fx,fz,p:Math.random(),d:Math.random()*2.2,a:c.pick(acts),s:size*(.88+Math.random()*.24),y:face?Math.atan2(-x,-z)+c.rnd(-.5,.5):c.rnd(0,TAU)})}
return {l,draw(st,t){for(const p of l){const i=smooth(p.d,p.d+1.5,t),o=smooth(T-2+p.d*.3,T-.5+p.d*.2,t),k=i*(1-o);if(k<=0)continue;const moving=k<.99;st.person(mix(p.fx,p.x,k),FL,mix(p.fz,p.z,k),moving?Math.atan2(p.x-p.fx,p.z-p.fz)+(o>0?Math.PI:0):p.y,moving?DO.run:p.a,p.p,{s:p.s})}if(words)l.slice(0,3).forEach((p,i)=>{const w=t-2.5-i*2.3;if(w>0&&w<2.4)c.bubble('mob'+i,words[i%words.length],[p.x,FL+2.05*size,p.z])})}};
}
const flashes=(c,l,t,o)=>{for(const p of l)if(Math.sin(t*(3.1+p.p*2)+p.p*40)>(c.calm?.995:.975)){c.v.halo(p.x+Math.sin(p.yaw)*.45,FL+1.7,p.z+Math.cos(p.yaw)*.45,.42,[.95,.98,1],.85);c.sfx('flash',{gap:.3,k:.4})}};
const people={
crowd(c,run){const m=mob(c,300,run.time,{acts:[DO.dance,DO.cheer,DO.argue,DO.film,DO.dance],words:['IS THIS THE LINE?','I DO NOT EVEN PLAY POOL.','WHO IS WINNING? WHAT?']}),d=jammed(c,8);c.sfx('feet');return {step(dt,t){c.sfx(t<3?'feet':'murmur',{gap:.5});if(Math.random()<dt*.35)c.sfx('cheer',{k:.5,gap:2});c.look(0,-.3,0,5,.5);d.step(dt,t)},draw(v,t){m.draw(c.stuff,t);d.draw(v,t,run.time)}}},
hallway(c,run){const s=c.side(1),n=c.people(70),b=Math.min(1.5,s.deep-.3),l=Array.from({length:n},(_,i)=>({u:Math.random(),d:i%2?1:-1,o:c.rnd(.45,b),p:Math.random(),v:.045+Math.random()*.05})),m=mob(c,90,run.time,{acts:[DO.argue,DO.dance,DO.stand]});return {step(dt){for(const p of l)p.u=((p.u+p.v*p.d*dt)%1+1)%1;c.sfx('murmur',{gap:.6})},draw(v,t){const k=smooth(0,1,t)*smooth(run.time,run.time-1,t)+.001;for(const p of l){const [x,z]=s.at(p.o,mix(s.from,s.to,p.u));c.stuff.person(x,FL,z,s.along+(p.d>0?0:Math.PI),DO.walk,p.p,{s:k})}m.draw(c.stuff,t);const q=s.at(1,0);if(t>3&&t<6)c.bubble('hall','EXCUSE ME. I LIVE HERE.',[q[0],FL+2.1,q[1]])}}},
pit(c,run){const m=mob(c,280,run.time,{acts:[DO.dance,DO.cheer,DO.cheer,DO.film],words:['ONE MORE SONG!','PLAY THE ONE WITH THE CUE!']});return {step(dt,t){c.sfx('cheer',{gap:2.4,k:.6});c.look(0,-.2,0,5,.42)},draw(v,t){m.draw(c.stuff,t);for(const p of m.l)if(p.a===DO.film&&t>p.d+1.6&&t<run.time-2)v.halo(p.x+Math.sin(p.y)*.4,FL+1.62,p.z+Math.cos(p.y)*.4,.07,[.8,.9,1],.8)}}},
squeeze(c,run){const m=mob(c,210,run.time,{acts:[DO.dance,DO.argue,DO.film,DO.stand],keep:.3,size:.92,words:['NICE MONITORS.','IS THAT A REAL CONCORDE?','MY ELBOW IS IN A DRAWER.']});return {step(dt,t){c.sfx('murmur',{gap:.5});if(Math.random()<dt*.5)c.jolt(.01);c.look(0,-.3,0,4,.6)},draw(v,t){m.draw(c.stuff,t)}}},
lost(c,run){
const b=c.box,n=c.people(170),l=Array.from({length:n},()=>{const [x,z]=c.spot();return {x,z,y:c.rnd(0,TAU),p:Math.random(),w:0}}),say=['HAVE YOU SEEN A DOOR?','IT HUMS. WHY DOES IT HUM?','WE TURNED LEFT FOR NINE DAYS.'];
return {step(dt){c.sfx('murmur',{gap:.9,k:.6});for(const p of l){p.w-=dt;if(p.w<0){p.w=.8+Math.random()*2.6;p.stop=Math.random()<.3;p.y+=c.rnd(-1.7,1.7)}if(p.stop)continue;const x=p.x+Math.sin(p.y)*dt*.85,z=p.z+Math.cos(p.y)*dt*.85;if(x<b.x0||x>b.x1||z<b.z0||z>b.z1||Math.abs(x)<EX+.3&&Math.abs(z)<EZ+.3){p.y+=Math.PI*.7;continue}p.x=x;p.z=z}},
draw(v,t){const q=run.time;l.forEach((p,i)=>{const k=smooth(i/n*2.5,i/n*2.5+.6,t)*smooth(q,q-1,t);if(k>0)c.stuff.person(p.x,FL,p.z,p.y,p.stop?DO.stand:DO.walk,p.p,{s:k});if(i<3&&t>2+i*3&&t<4.6+i*3)c.bubble('lost'+i,say[i],[p.x,FL+2,p.z])})}};
},
celebrity(c){
const s=c.side(1.4),st=c.stuff,o=Math.min(1.25,s.deep-.5),photo=Array.from({length:Math.min(22,c.people(15))},(_,i)=>{const a=(i%2?1:-1)*(1+(i>>1)%4*.34),w=s.at(o-.35+(i>>3)*.45+(i%3)*.06,a);return {x:w[0],z:w[1],a,p:Math.random(),yaw:0}});
const at=t=>{const k=t<3.4?smooth(0,3.4,t)*.5:t<8.2?.5:.5+smooth(8.2,11.6,t)*.5;return s.at(o+.25,mix(s.from-.2,s.to+.2,k))};
return {
step(dt,t){const p=at(t);c.look(p[0],-.2,p[1],3.9,.27);c.sfx('murmur',{gap:.8,k:.6});if(t<.1||Math.abs(t-3.6)<.03)c.sfx('cheer',{gap:1,k:.8})},
draw(v,t){const p=at(t),go=t<3.4||t>8.2,f=go?s.along:s.yaw,k=smooth(0,.4,t)*smooth(12,11.5,t)+.001;st.person(p[0],FL,p[1],f,go?DO.walk:t<6?DO.cheer:DO.dance,.2,{c:[1,.78,.16],wear:['shades'],s:1.04*k});for(const [a,b] of [[-.55,-.3],[.55,-.3],[-.5,.38],[.5,.38]]){const q=[p[0]+s.tx*a+s.nx*b,p[1]+s.tz*a+s.nz*b];st.person(q[0],FL,q[1],f,go?DO.walk:DO.stand,.4+a*.1,{kind:'suit',c:[.07,.07,.09],wear:['shades'],s:1.08*k})}
for(const q of photo){q.yaw=Math.atan2(p[0]-q.x,p[1]-q.z);st.person(q.x,FL,q.z,q.yaw,DO.film,q.p,{wear:['camera'],s:k})}flashes(c,photo,t);if(t>3.6&&t<8)c.bubble('celeb',t<5.6?'I AM BASICALLY A POOL PLAYER NOW.':'LINK IN MY FOREHEAD.',[p[0],FL+2.15,p[1]])}
};
},
tiger(c){
const cat=c.mode.cat;if(!cat||!cat.ready)return null;const d=c.chance(.5)?1:-1,run=scared(c,c.people(14),[0,0],6.5),b=c.box,back=Math.max(b.z0+.45,-EZ-.95),v=3.9,x0=-5.4;let roar=false,n=0;
return {
step(dt,t){const X=(t-.5)*v+x0;c.look(0,.1,0,4.3,.26);if(!roar&&t>.25){roar=true;c.sfx('roar');c.shake(.5)}if(Math.abs(X)<EX&&t<4)c.sfx('paw',{gap:.13,n:n++,x:X*d});if(X>-EX-.1&&!this.on){this.on=true;c.shake(.6);c.jolt(.045);c.dust(-EX*d,.06,0,10)}if(X>EX+.9&&!this.off){this.off=true;c.shake(.4);c.dust((EX+.9)*d,FL+.05,0,12)}if(t>5&&!this.r2){this.r2=true;c.sfx('roar',{k:.6})}},
draw(w,t){const X=(t-.5)*v+x0,a=Math.abs(X),lift=mix(FL,0,smooth(EX+1.15,EX+.12,a))+.22*Math.sin(Math.PI*clamp((a-EX-.1)/1.05,0,1))*(a<EX+1.15?1:0);if(t>.4&&X<5.6)cat.draw(w,t,{from:.5,x0,v,dir:d,y:lift});else if(t>3.5)cat.draw(w,t,{from:3.6,x0,v,dir:-d,y:FL,z:back});run(c.stuff,t)}
};
},
skeletons(c){
const st=c.stuff,n=Math.min(44,Math.max(7,c.bitsOf(26))),l=Array.from({length:n},(_,i)=>({u:i/n,g:.5+Math.random()*.6,p:Math.random(),d:i%5===0}));let u=0;
return {step(dt,t){u+=dt*.06;c.sfx('bones',{gap:.16,n:Math.floor(t*7),k:.55});if(Math.random()<dt*.5){const p=c.ring(Math.random(),.7);c.sfx('boing',{k:.5});c.fly('ball',5,[p[0],FL+1.2,p[1]],{up:2,out:1.2,r:.035,c:[.95,.92,.84],life:3})}c.look(0,-.3,0,4.7,.4)},
draw(v,t){const s=smooth(0,.5,t)*smooth(11,10.3,t)+.001;for(const p of l){const [x,z,y]=c.ring(u+p.u+Math.sin(t*.8+p.p*9)*.012,p.g);st.person(x,FL+Math.abs(Math.sin(t*8+p.p*9))*.08,z,p.d?y+t*5:y,DO.bones,p.p,{kind:'skeleton',s})}if(t>2&&t<5)c.bubble('skel','RATTLE RATTLE',(q=>[q[0],FL+2,q[1]])(c.ring(u+l[0].u,l[0].g)))}};
},
vacuum(c){
const st=c.stuff;let u=Math.random(),full=false;for(let i=0;i<c.bitsOf(46);i++){const p=c.ring(Math.random(),c.rnd(.35,1.1));c.swarm.add('ball',p[0],FL+1.5+Math.random(),p[1],0,0,0,{r:.032,c:RAINBOW[i%8],life:12,bounce:.3})}
return {
step(dt,t){u+=dt*.055*(full?0:1);const p=c.ring(u,.72);c.look(p[0]*.8,-.1,p[1]*.8,4.4,.34);const h=[p[0]+Math.sin(p[2])*1.05,p[1]+Math.cos(p[2])*1.05];if(t<8.2){c.sfx('hover',{gap:.42,k:.7});c.pull=q=>{const dx=h[0]-q.x,dz=h[1]-q.z,d=Math.hypot(dx,dz);if(q.y<-.2&&d<1.1){q.still=0;q.vx+=dx/d*.5;q.vz+=dz/d*.5;if(d<.2){q.t=q.life;c.sfx('suck',{gap:.2,k:.5})}}}}else if(!full){full=true;c.sfx('blast');c.poof(p[0],FL+.4,p[1],1);c.fly('ball',90,[p[0],FL+.5,p[1]],{up:4.4,out:2.6,r:.032,life:4,color:i=>RAINBOW[i%8]})}},
draw(v,t){const p=c.ring(u,.72),s=smooth(0,.5,t)*smooth(11,10.4,t)+.001,x=p[0]+Math.sin(p[2])*.45,z=p[1]+Math.cos(p[2])*.45,g=1+(t<8.2?Math.sin(t*26)*.02+t*.05:0);st.person(p[0],FL,p[1],p[2],full?DO.stand:DO.carry,.63,{c:[.95,.55,.15],s,wear:['cap'],wc:[.2,.3,.6]});st.one('vac',x,FL,z,yawQ(p[2]),s*g,{uTint:[.85,.2,.2,1]});st.span('cable',[x,FL+.3,z],[p[0]+Math.sin(p[2])*1.3,FL+.06,p[1]+Math.cos(p[2])*1.3],.035*s);if(full&&t<10.4)c.bubble('vac','Every single time.',[p[0],FL+2,p[1]])}
};
},
band(c){
const st=c.stuff,rows=Math.max(3,Math.min(9,Math.round(c.people(24)/3))),l=[];for(let i=0;i<rows;i++)for(const o of [-.38,0,.38])l.push({i,o,drum:i%3===1,p:(i%2)*.5+.1});let u=Math.random(),bar=-1;
return {step(dt,t){u+=dt*.035;c.app.radio.soft(.08,.5);const b=Math.floor(t/2);if(b!==bar&&t<12.2){bar=b;c.sfx('march',{bar:b,gap:1})}c.look(0,-.3,0,4.7,.36);c.shake(dt*.3)},
draw(v,t){const s=smooth(0,.6,t)*smooth(13,12.3,t)+.001;for(const p of l){const [x,z,y]=c.ring(u-p.i*.032,.85+p.o);st.person(x,FL,z,y,p.drum?DO.carry:DO.film,p.p,{c:[.82,.1,.14],s,wear:['shako',p.drum?'drum':'horn'],wc:p.drum?[1,1,1]:[1,1,1]});if(p.i===0&&p.o===0){st.person(x+Math.sin(y)*.8,FL,z+Math.cos(y)*.8,y,DO.cheer,.1,{c:[1,1,1],wear:['shako'],s:s*1.06})}}}};
},
rage(c){
const s=c.side(1),st=c.stuff,p=s.at(.62,c.rnd(-.7,.7)),top=Math.min(c.box.top+.25,2.9),who=c.mode.match?c.mode.match.names[1]:'Somebody',out=c.spot();let a=0;
return {step(dt,t){c.look(p[0],.35,p[1],3.9,.16);if(t>1.1&&!a){a=1;c.sfx('whoosh');c.sfx('gasp')}if(t>1.5&&a===1){a=2;c.sfx('clunk');c.dust(p[0],top,p[1],20,[.9,.88,.84,.55]);c.shake(.4);c.fly('brick',7,[p[0],top-.05,p[1]],{up:.2,out:.7,size:.6,r:.03,life:3,c:[1.3,1.9,2.2]})}if(t>5.6&&a===2){a=3;c.sfx('clack',{n:9})}},
draw(v,t){const w=walk([[2.6,...p],[6.6,...out]],t),arm=t<1.1;st.person(w[0],FL,w[1],t<2.6?s.yaw:w[2],t<1.1?DO.argue:t<2.6?DO.cheer:DO.walk,.47,{c:[.2,.3,.75],s:smooth(0,.3,t)*smooth(7,6.6,t)+.001});
const y=arm?FL+1:t<1.5?mix(FL+1.5,top-1.2,(t-1.1)/.4):t<5.3?top-1.25:Math.max(FL+.03,top-1.25-(t-5.3)**2*5),lie=smooth(5.5,5.75,t),sw=t>1.5&&t<2.4?Math.sin((t-1.5)*40)*.05*(2.4-t):0;st.span('stick',[p[0]+.28,y,p[1]],[p[0]+.28+sw+(arm?.2:0)+lie*1.3,y+1.4*(1-lie)+.01,p[1]+(arm?.15:0)],.026*smooth(7,6.7,t)+.0001);if(t>.2&&t<4.6)c.bubble('rage',t<1.1?'THE TABLE IS TILTED!':t<2.7?'THE CEILING IS TILTED!':`${who} has left the chat.`,[w[0],FL+2,w[1]])}};
},
sport(c){
const s=c.side(1.7),st=c.stuff,o=Math.min(1.7,s.deep-.55),hoop=s.at(o,0),team=Array.from({length:6},(_,i)=>{const w=s.at(.45+(i%3)*.32,(i-2.5)*.66);return {x:w[0],z:w[1],p:(i+.3)/6.5}}),rim=[hoop[0]-s.nx*.22,FL+2.1,hoop[1]-s.nz*.22];let n=-1,points=24;const H=1.15;
return {
step(dt,t){c.look(hoop[0]*.8,0,hoop[1]*.8,4.5,.2);const i=Math.floor((t-.8)/H);if(i!==n&&i>=0&&t<10.2){if(n>=0&&n%3===2){points+=8;c.sfx('swish');c.sfx('cheer',{k:.8,gap:.5});c.party(...rim,40)}else c.sfx('dribble');n=i}if(t<.1)c.sfx('whistle',{gap:1})},
draw(v,t){const q=yawQ(s.yaw),k=smooth(0,.6,t)*smooth(11,10.4,t)+.001;st.one('hoop',hoop[0],FL,hoop[1],q,k);st.board('sport'+points,(g,w,h)=>{g.fillStyle='#0c0f16';g.fillRect(0,0,w,h);g.fillStyle='#ffb02e';g.textAlign='center';g.font=`800 ${h*.4}px sans-serif`;g.fillText(`HOME ${points}`,w*.28,h*.64);g.fillStyle='#ff4f6d';g.fillText('AWAY Z',w*.73,h*.64)},hoop[0]+s.nx*.1,FL+2.62,hoop[1]+s.nz*.1,q,1.3*k,.34*k,{px:256,glow:1.3});
const i=Math.max(0,n),f=clamp((t-.8)/H-i,0,1),a=team[(i*5)%6],shot=i%3===2,b=shot?rim:team[((i+1)*5)%6],A=[a.x,FL+1.5,a.z],B=shot?rim:[b.x,FL+1.5,b.z],fall=shot&&f>.72?(f-.72)*4:0,m=shot?Math.min(1,f/.72):f;if(t>.8&&t<10.3)st.put('basket',mix(A[0],B[0],m),mix(A[1],B[1],m)+Math.sin(m*Math.PI)*(shot?.95:.45)-fall*.9,mix(A[2],B[2],m),{s:.12,rx:t*7,yaw:t*3});for(const [j,p] of team.entries())st.person(p.x,FL,p.z,Math.atan2(hoop[0]-p.x,hoop[1]-p.z)+(shot?0:.6),shot&&f<.3&&p===a?DO.cheer:j%2?DO.run:DO.argue,p.p,{c:j%2?[.95,.35,.1]:[.15,.45,.95],s:k})}
};
},
jam(c,run){const d=jammed(c,44,true);return {step(dt,t){d.step(dt,t);c.look(d.at[0],-.2,d.at[1],4,.28)},draw(v,t){d.draw(v,t,run.time)}}},
court(c){
const s=c.side(1.5),st=c.stuff,o=Math.min(1.75,s.deep-.5),J=s.at(o,0),B=s.at(o-.32,0),law=[s.at(.55,-1),s.at(.55,1)],jury=Array.from({length:Math.min(14,c.people(10))},(_,i)=>{const w=s.at(.95+(i%2)*.42,(i<7?-1:1)*(1.75+(Math.floor(i/2)%4)*.4));return {x:w[0],z:w[1],p:Math.random()}}),say=[...SPEECH.court].sort(()=>Math.random()-.5),end=c.pick(SPEECH.verdict);let done=false;
return {
step(dt,t){c.look(J[0]*.9,-.1,J[1]*.9,4.1,.22);c.sfx('murmur',{gap:1,k:.5});if(t<.2)c.sfx('gavel',{gap:1});if(!done&&t>9.6){done=true;c.sfx('gavel',{gap:.5});c.shout(end,{small:'The court has decided',time:3});c.sfx('gasp')}},
draw(v,t){const k=smooth(0,.5,t)*smooth(13,12.4,t)+.001,q=yawQ(s.yaw),hit=t<.9||t>9.5&&t<10.4?Math.abs(Math.sin(t*12)):0;st.one('bench',B[0],FL,B[1],q,k);st.person(J[0],FL+.34*k,J[1],s.yaw,t>9.5?DO.argue:DO.stand,.5,{kind:'suit',c:[.06,.06,.08],wear:['wig'],s:k});const g=[B[0]+s.tx*.55,B[1]+s.tz*.55];st.one('gavel',g[0],FL+1.14*k,g[1],Q.mul(q,Q.axis(1,0,0,-.4-hit*1.1)),1.15*k);
law.forEach((w,i)=>st.person(w[0],FL,w[1],Math.atan2(law[1-i][0]-w[0],law[1-i][1]-w[1])+(i?-.4:.4),DO.argue,.25+i*.5,{kind:'suit',c:i?[.25,.2,.35]:[.3,.3,.34],s:k}));for(const p of jury)st.person(p.x,FL,p.z,s.yaw,t>9.6?DO.cheer:DO.stand,p.p,{s:k*.96});
const i=Math.floor((t-.9)/2.15);if(i>=0&&i<4&&t<9.5){const w=i%2?law[1]:i===0?law[0]:[J[0],J[1]];c.bubble('court',say[i],[w[0],FL+(i%2||i===0?2:2.35),w[1]])}}
};
},
staff(c){
const s=c.side(1.2),st=c.stuff,n=Math.min(11,c.people(8));return {step(dt,t){c.sfx('groove',{gap:1.98,bar:Math.floor(t/2)});c.app.radio.soft(.12,.5);c.look(...(w=>[w[0],-.3,w[1]])(s.at(.9,0)),4.1,.28)},
draw(v,t){const k=smooth(0,.5,t)*smooth(11,10.4,t)+.001;for(let i=0;i<n;i++){const [x,z]=s.at(Math.min(1.05,s.deep-.3)+Math.sin(t*2)*.12,(i-(n-1)/2)*.58+Math.sin(t*1.25)*.35);st.person(x,FL,z,s.yaw+Math.sin(t*2.5)*.3,DO.dance,.3,{c:[.85,.14,.18],wear:['cap','apron'],wc:[1,1,1],s:k})}}};
},
mannequins(c){
const st=c.stuff,l=Array.from({length:Math.min(20,c.people(13))},()=>{const [x,z]=c.spot();return {x,z,y:0,p:Math.random()}});let next=2,blink=9;const step=()=>{blink=0;c.sfx('creak',{k:.5});for(const p of l){const d=Math.hypot(p.x,p.z),k=c.onTable(p.x*.8,p.z*.8)||Math.abs(p.x)<EX+.6&&Math.abs(p.z)<EZ+.6?1:.84;p.x*=k;p.z*=k;p.y=Math.atan2(c.v.eye[0]-p.x,c.v.eye[2]-p.z)}};
return {step(dt,t){blink+=dt;next-=dt*(c.aiming?1.6:1);if(next<0&&t<11.5){next=2.1;step()}c.dim*=1-.72*smooth(.32,.0,blink)},draw(v,t){const k=smooth(0,.3,t)*smooth(13,12.6,t)+.001;for(const p of l)st.person(p.x,FL,p.z,p.y,DO.stand,p.p,{kind:'manny',s:k})}};
},
entity(c){
const s=c.side(1.1),st=c.stuff,a=s.at(Math.min(s.deep,2.8),1.4),b=s.at(.42,.25),say=SPEECH.entity;
return {step(dt,t){c.look(b[0]*.9,.52,b[1]*.9,4.9,.13);c.dim*=mix(1,.62,smooth(0,1.5,t)*smooth(12,10.5,t));c.mood='dark';c.moodK=.55*smooth(0,1.5,t)*smooth(12,10.5,t);if(Math.abs(t-6.6)<.04)c.sfx('tap',{gap:1});if(Math.abs(t-7.2)<.04)c.sfx('aww',{gap:1});if(Math.random()<dt*.5)c.sfx('creak',{k:.35,gap:1.5})},
draw(v,t){const w=walk([[.2,...a],[3.4,...b],[9,...b],[12,...a]],t),low=smooth(3.8,4.8,t)*smooth(8,7.2,t),aim=t>4.6&&t<7.4,push=t>6&&t<6.7?Math.sin((t-6)/.35*Math.PI/2)*.16:aim?Math.sin(t*3)*.03:0;st.person(w[0],FL,w[1],w[3]?w[2]:s.yaw,w[3]?DO.walk:aim?DO.film:DO.stand,.05,{kind:'entity',rx:low*.34,s:1.28});if(t>3.2&&t<8.6){const h=[w[0]-s.nx*(.5*low)+s.tx*.2,mix(FL+1.35,.22,low),w[1]-s.nz*(.5*low)+s.tz*.2];st.span('stick',[h[0]+s.nx*(.8-push),h[1]+.18*low+(1-low)*-.9,h[2]+s.nz*(.8-push)],[h[0]-s.nx*(.45+push),h[1]-.1*low+(1-low)*.5,h[2]-s.nz*(.45+push)],.024)}
const i=t<3.4?-1:t<4.6?0:t<6?1:t<7?2:t<8.4?3:t<10.4?4:-1;if(i>=0)c.bubble('entity',say[i],[w[0],FL+2.75-low*.5,w[1]],'low')}};
}
};
function jammed(c,n,burst=false){
const s=c.side(1.6),st=c.stuff,o=Math.min(1.9,s.deep-.25),at=s.at(o,burst?0:s.to*.55),off=burst?0:s.to*.55,N=Math.min(70,c.people(n,5)),dolls=new Dolls(c),l=Array.from({length:N},(_,i)=>{const r=Math.sqrt(i/N)*1.5,a=c.rnd(-1,1);return {b:i<5?c.rnd(-.25,.35):.25+r*.9,a:i<5?(i-2)*.2:a*(.35+r*.6),p:Math.random(),d:Math.random()*1.5,y:c.rnd(-.5,.5)}});let out=false;
return {at,step(dt,t){if(burst){c.sfx('murmur',{gap:.5});if(Math.random()<dt*.7)c.sfx('honk',{f:c.rnd(300,700),k:.4,gap:.5});if(t<7&&Math.random()<dt*1.2)c.shake(.2);if(!out&&t>7){out=true;c.sfx('blast');c.sfx('boing');c.shake(.8);c.jolt(.03);c.poof(at[0],FL+1,at[1],1);l.forEach((p,i)=>{if(i<26){const k=c.rnd(1.6,3.8),e=c.rnd(-2.2,2.2);dolls.throw(at[0],at[1],-s.nx*k+s.tx*e,c.rnd(3.2,5.6),-s.nz*k+s.tz*e)}})}}dolls.step(dt)},
draw(v,t,T){const k=smooth(0,.4,t)*smooth(T,T-.5,t)+.001,q=yawQ(s.yaw);st.put('frame',at[0],FL,at[1],{yaw:s.yaw,s:k});if(!out)for(const p of l){const i=smooth(p.d,p.d+1.1,t),w=s.at(o+p.b+(1-i)*1.4+Math.sin(t*9+p.p*20)*.02,off+p.a+Math.sin(t*7+p.p*30)*.03);if(i>0)st.person(w[0],FL,w[1],s.yaw+p.y,i<1?DO.run:p.p<.5?DO.argue:DO.cheer,p.p,{s:i*k})}dolls.draw(st);if(burst&&t>1.5&&t<6.8)c.bubble('jam',['AFTER YOU.','NO, AFTER YOU.','I INSIST.','SOMEBODY HAS A SOFA.'][Math.floor((t-1.5)/1.4)%4],[at[0]-s.nx*.1,FL+2.3,at[1]-s.nz*.1])}};
}
return {Dolls,flashes,mob,people}});
def('chaos/force.js',()=>{
const {STILL,MOVING}=$('physics.js');
const LONG={quake:3.4,hole:3.3,zerog:5.5,lowg:6.5},CAP=8;
class Force{
constructor(kind,d={}){this.kind=kind;this.d=d;this.t=0;this.live=false}
copy(){const f=new Force(this.kind,this.d);f.t=this.t;f.live=this.live;return f}
struck(){this.t=0;this.live=true}
get on(){return this.live&&this.t<LONG[this.kind]}
grip(){return !this.on?1:this.kind==='zerog'?.16:this.kind==='lowg'?.34:1}
before(sim,dt){
this.t+=dt;if(!this.on)return;const t=this.t,d=this.d,wake=i=>{if(sim.state[i]===STILL){sim.state[i]=MOVING;sim.calm[i]=0}};
if(this.kind==='quake'){                                             // the floor shakes back and forth, softer towards the end
const k=Math.min(1,t*2.5)*Math.min(1,(LONG.quake-t)*1.2)*(d.k||1),ax=k*2.3*Math.sin(t*17+d.a)*Math.cos(t*3.1+d.b),az=k*2*Math.sin(t*14.3+d.b)*Math.cos(t*2.3+d.a);for(let i=0;i<16;i++)if(sim.on(i)){wake(i);if(sim.state[i]===MOVING){sim.vx[i]+=ax*dt;sim.vz[i]+=az*dt}}
}else if(this.kind==='hole'&&t>.25){                                 // pulls, and turns what it pulls. In its middle it lets go, so nothing gets stuck
const g=Math.min(1,(t-.25)*2)*Math.min(1,(LONG.hole-t)*2);for(let i=0;i<16;i++)if(sim.on(i)){const x=d.x-sim.x[i],z=d.z-sim.z[i],q=Math.hypot(x,z);if(q>d.r||q<.03)continue;const a=g*d.k*(1-q/d.r)*Math.min(1,q/.09);if(a>.25)wake(i);if(sim.state[i]===MOVING){sim.vx[i]+=(x/q*a-z/q*a*.42)*dt;sim.vz[i]+=(z/q*a+x/q*a*.42)*dt}}
}
}
after(sim){if(!this.on)return;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const v=Math.hypot(sim.vx[i],sim.vz[i]);if(v>CAP&&i){sim.vx[i]*=CAP/v;sim.vz[i]*=CAP/v}}}
}
return {CAP,Force,LONG}});
def('chaos/things.js',()=>{
const {clamp,mix,Q,TAU,smooth,M4}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {HX,HZ,POCKETS}=$('table.js');
const {DO}=$('crowd.js');
const {FL,RAINBOW,ballColor}=$('chaos/stuff.js');
const {yawQ}=$('chaos/ground.js');
const {Force,LONG}=$('chaos/force.js');
const {mob}=$('chaos/people.js');
const {scared,PAINT}=$('chaos/street.js');
const {ERRORS,MEMES}=$('chaos/config.js');
const LIGHTS=[[255,60,120],[60,190,255],[255,200,50],[120,255,140],[190,90,255],[255,120,40]],bump=(t,a,b)=>smooth(a,a+.5,t)*smooth(b,b-.5,t);
const big=(d,i,x,y,z,r,q,id=8)=>{if(i>=40)return i;const o=i*12;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=q[0];d[o+5]=q[1];d[o+6]=q[2];d[o+7]=q[3];d[o+8]=id;d[o+9]=1;d[o+10]=1;d[o+11]=0;return i+1};
const spots=(c,t,n,k)=>{const f=c.v.flats;for(let i=0;i<n;i++){const a=i*2.4+t*.55*(i%2?1:-1),r=.5+(i*.37%1)*3.4,x=Math.cos(a)*r*1.25,z=Math.sin(a)*r,y=c.onTable(x,z)?.002:FL+.012;f.glow(x,z,.2+(i%3)*.09,LIGHTS[i%6],.55*k,{y})}};
const beams=(c,v,t,n,k,from)=>{v.gpu.blend('add');for(let i=0;i<n;i++){const [x,y,z]=from(i),a=Math.sin(t*.9+i*1.3)*.5,b=Math.sin(t*.7+i*2.1)*.45,l=LIGHTS[i%6];c.stuff.one('beam',x,y,z,Q.mul(Q.axis(1,0,0,a),Q.axis(0,0,1,b)),[.34,3.1,.34],{uTint:[l[0]/255,l[1]/255,l[2]/255,.11*k]})}v.gpu.blend('mix')};
const person=(c,x,z,act,p,o)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),act,p,o);
const things={
giant8(c){
const ids=c.loose(1+Math.floor(Math.random()*3)),r=.33,near=c.onCloth();let best=[0,0],d=-1;for(let i=0;i<40;i++){const x=c.rnd(-.75,.75),z=c.rnd(-.22,.22),q=Math.min(...near.map(j=>Math.hypot(c.sim.x[j]-x,c.sim.z[j]-z)),9);if(q>d){d=q;best=[x,z]}}
const [X,Z]=best,go=ids.map(i=>{const [x,z]=c.xz(i);let p=POCKETS[0],q=9;for(const k of POCKETS){const l=Math.hypot(k.x-x,k.z-z);if(l<q){q=l;p=k}}return {i,x,z,p}}),e=c.v.eye,side=e[2]>0?-1:1;let hit=false,done=false;const commit=()=>{if(hit&&!done){done=true;if(ids.length)c.pot(ids)}};c.sfx('whirr');
return {
step(dt,t){
c.look(X*.4,.25,-.1*side,3.7,.3);if(!hit&&t>.85){hit=true;c.sfx('boom');c.sfx('clack',{n:10});c.shake(1);c.jolt(.13);c.bits.ring(X,.02,Z,1.1,[1,.9,.7,.8],.6);c.dust(X,.05,Z,26,[.7,.78,.7,.5],1.4);c.fly('ball',16,[X,.1,Z],{up:2.6,out:2,r:.018,life:3,color:i=>RAINBOW[i%8]})}
if(hit)for(const g of go){const k=clamp((t-.9)/.95,0,1);if(!done){c.move(g.i,(g.p.x-g.x)*k,Math.sin(Math.min(1,k*1.05)*Math.PI)*.3-(k>.93?(k-.93)*1.6:0),(g.p.z-g.z)*k)}if(k>=1&&!g.in){g.in=true;c.sfx('clunk',{gap:.03});c.sparkle(g.p.x,.06,g.p.z,10)}}if(t>1.95)commit();if(t>2.55&&!this.off){this.off=true;c.sfx('drop',{k:.6});c.shake(.5)}
},
more(dd,i){const t=this.t;let y,x=X,z=Z,a=0;if(t<.85)y=r+3.4*(1-(t/.85)**2);else if(t<1.7)y=r+.5*Math.sin((t-.85)/.85*Math.PI);else{const k=t-1.7,out=Math.min(1,k/.85);z=mix(Z,side*(EZ+r+.1),out);y=out<1?r+.35*Math.sin(out*Math.PI*.8)-out*out*.2:Math.max(FL+r,r-.2-(k-.85)**2*6);if(k>1){x=X+(k-1)*2.4*(X<0?-1:1)}a=k*4}return big(dd,i,x,y,z,r,Q.mul(Q.axis(1,0,0,-.9+a*side),yawQ(.2)))},
draw(v,t){this.t=t;if(t<.85)v.flats.disc(X,Z,.1+.24*t/.85,[0,0,0],.5*t/.85)},tick(t){this.t=t},t:0,end:commit};
},
double(c){
const s=c.side(1.7),k=Math.min(1,(s.deep-.1)/1.66),o=.06+.8*k,[x,z]=s.at(o,0),q=s.nx?yawQ(Math.PI/2):undefined,y0=FL*(1-k);let n=0;const fans=Array.from({length:Math.min(9,c.people(6))},()=>[...c.spot(),Math.random()]);
return {step(dt,t){c.look(x*.7,0,z*.7,4.9,.34);const a=t-.3,y=a<0?9:a<.75?4*(1-(a/.75)**2):a<1.2?.28*Math.sin((a-.75)/.45*Math.PI):0,down=smooth(7.5,9,t)*2.2;if(y<8)c.twin(x,y0+y-down,z,q,k);if(n===0&&a>.75){n=1;c.sfx('boom');c.sfx('clack',{n:12});c.shake(1);c.jolt(.07);c.dust(x,FL+.1,z,30,[.75,.7,.62,.5],2);c.fly('ball',24,[x,.15,z],{up:3.2,out:2.3,r:.0286,life:5,color:i=>RAINBOW[i%8]})}if(n===1&&a>1.2){n=2;c.sfx('drop',{k:.4});c.shake(.4)}if(n===2&&t>7.5){n=3;c.sfx('warp');}if(t>7.5)c.shake(dt)},
draw(v,t){for(const [a,b,p] of fans)if(t>1.4)person(c,a,b,t<3?DO.cheer:DO.argue,p,{s:bump(t,1.4,9)+.001})}};
},
hand(c){
const l=c.onCloth().filter(i=>i&&i!==8).sort(()=>Math.random()-.5).slice(0,3),used=[],jobs=l.map((i,n)=>{let to;for(let k=0;k<20;k++){to=c.freePlace();if(used.every(u=>Math.hypot(u[0]-to[0],u[1]-to[1])>.09))break}used.push(to);const [x,z]=c.xz(i);return {i,x,z,to,from:.35+n*1.55}});if(!jobs.length)return null;
const at=t=>{let j=jobs.find(q=>t<q.from+1.55)||jobs[jobs.length-1],a=clamp(t-j.from,0,1.55),k=smooth(.5,1.15,a),up=a<.4?1-smooth(0,.4,a):a<1.25?smooth(.45,.7,a)*smooth(1.25,1,a):smooth(1.3,1.55,a);return {j,x:mix(j.x,j.to[0],k),z:mix(j.z,j.to[1],k),up:up*.34+smooth(5,5.4,t)*2,hold:a>.4&&a<1.27}};
return {step(dt,t){c.look(0,.3,0,3.8,.36);const h=at(t);if(h.hold&&!h.j.done){c.move(h.j.i,h.x-h.j.x,Math.max(0,h.up),h.z-h.j.z);if(!h.j.got){h.j.got=true;c.sfx('tap',{k:1})}}for(const j of jobs)if(!j.done&&t>j.from+1.24){j.done=true;c.place(j.i,...j.to);c.sfx('tap');c.dust(j.to[0],.02,j.to[1],4,[.6,.75,.65,.4],.4)}},
draw(v,t){const h=at(t),e=c.v.eye,w=Math.atan2(e[0],e[2])*.35;c.stuff.one(h.hold?'pinch':'hand',h.x,h.up-.012+(1-smooth(0,.35,t))*1.8,h.z,yawQ(w),1.55)}};
},
flip(c){
const e=c.v.eye,s=e[2]>0?-1:1,x=c.rnd(-.5,.5);let n=0;return {
step(dt,t){const a=clamp((t-1.1)/1.5,0,1);c.look(0,.45,0,4.8,.26);if(a>0&&a<1){c.table(0,Math.sin(a*Math.PI)*1.35,0,Q.axis(1,0,0,-s*a*TAU));for(const i of c.onCloth())c.move(i,0,Math.sin(a*Math.PI)*.12*(1+i%4*.3),0)}if(n===0&&t>1.05){n=1;c.sfx('whoosh');c.sfx('gasp');c.slow=.7}if(n===1&&a>=1){n=2;c.sfx('boom');c.sfx('clack',{n:14});c.shake(1);c.jolt(.06);c.dust(0,FL+.1,0,30,[.75,.7,.62,.5],2.2)}},
draw(v,t){const z=s*(EZ+.3);c.stuff.person(x,FL,z,s>0?Math.PI:0,t<1?DO.argue:t<1.5?DO.cheer:t<3?DO.stand:DO.cheer,.27,{c:[.85,.3,.25],s:bump(t,0,5)+.001});c.bubble('flip',t<1.1?'I WAS WINNING!':t>2.8?'...I feel better now.':'',[x,FL+2,z])}};
},
tiny(c){
const n=Math.min(14,c.people(10)),l=Array.from({length:n},(_,i)=>{const a=i/n*TAU+.2;return [Math.cos(a)*1.05,Math.sin(a)*.95,Math.random()]});let a=0;
return {step(dt,t){const k=mix(1,.2,smooth(.3,1.1,t)*smooth(5.7,4.9,t)),w=1+Math.sin(t*19)*.03*smooth(1.5,1,t);c.table(0,FL*(1-k*w),0,yawQ(smooth(1.2,4.8,t)*TAU*.5*0),k*w);c.look(0,mix(0,FL+.25,smooth(.3,1.1,t)*smooth(5.7,4.9,t)),0,mix(3.9,2.7,smooth(.3,1.2,t)*smooth(5.6,4.8,t)),.66);if(!a&&t>.3){a=1;c.sfx('boing',{f:520});c.sfx('gasp')}if(a===1&&t>4.9){a=2;c.sfx('boing',{f:140})}if(t>1.6&&t<4.6)c.sfx('murmur',{gap:.7,k:.6})},
draw(v,t){const k=bump(t,.7,5.3);if(k<=0)return;l.forEach(([x,z,p],i)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),i%3?DO.film:DO.argue,p,{s:k,rx:.28}));if(t>1.5&&t<4.6)c.bubble('tiny',t<3?'AWWW. LOOK AT ITS LITTLE POCKETS.':'DO NOT BREATHE ON IT.',[l[0][0],FL+2,l[0][1]])}};
},
noclip(c){
let n=0;return {step(dt,t){const a=t<.9?0:t<2?-((t-.9)**2)*2.1:t<2.9?-9:t<3.5?3.6*(1-((t-2.9)/.6)**2):t<4?.22*Math.sin((t-3.5)/.5*Math.PI):0,j=t<.9?Math.sin(t*71)*.012*t:0;c.table(j,a,-j,Q.axis(0,0,1,t<2?smooth(.9,2,t)*.25:0));c.look(0,-.1,0,4.3,.36);c.vhs=t<3.4;if(t<.9)c.sfx('glitch',{gap:.35,k:.5});if(n===0&&t>.9){n=1;c.sfx('warp');c.dust(0,FL+.05,0,16,[.85,.78,.45,.5],2)}if(n===1&&t>3.48){n=2;c.sfx('boom');c.sfx('clack',{n:12});c.shake(1);c.jolt(.06);c.dust(0,FL+.1,0,26,[.85,.78,.45,.5],2.2)}},
draw(v,t){if(t>1.2&&t<3.2){const k=bump(t,1.1,3.3);for(let i=0;i<4;i++)v.flats.ring(0,0,.4+i*.35+Math.sin(t*6+i)*.05,.02,[255,235,120],.6*k,{y:FL+.014,dashes:18,turn:t*(i%2?1:-1)})}}};
},
towers(c){
const s=c.side(1.5),o=Math.min(1.35,s.deep-.45),rows=Math.max(8,Math.round(13*Math.min(1,c.most/420))),T=[-.95,.95].map((a,i)=>({a,hit:0,i})),r=.062,pin=k=>k<.32?.2+.1*Math.sin(k/.32*Math.PI/2):k<.68?mix(.3,.1,smooth(.32,.68,k)):.1+.07*Math.sin((k-.68)/.32*Math.PI),balls=[];
for(let j=0;j<rows;j++){const k=j/(rows-1),R0=pin(k),n=Math.max(3,Math.round(R0*TAU/(r*2.05)));for(let i=0;i<n;i++)balls.push([R0,i/n*TAU+j*.3,j*r*1.78+r,j])}const H=rows*r*1.78,from=s.at(o,s.to+.6),fans=Array.from({length:Math.min(10,c.people(8))},()=>[...c.spot(),Math.random()]);
const P=t=>{const k=(t-1.6)/1;if(k<0)return [...from,1.2];const a=mix(s.to+.5,s.from-.8,clamp(k/4.2,0,1)),w=s.at(o,a);return [w[0],w[1],FL+.3+Math.abs(Math.cos(k*Math.PI*1.05))*.95,a]};
return {
step(dt,t){const m=s.at(o,0);c.look(m[0]*.9,-.1,m[1]*.9,4.4,.24);const p=P(t);if(t>1.6&&t<6)c.sfx('boing',{gap:.9,f:130,k:.6});for(const q of T)if(!q.hit&&t>1.7&&p[3]<q.a+.38){q.hit=t;const w=s.at(o,q.a);c.sfx('collapse');c.sfx('clack',{n:16,long:.8});c.sfx('crash',{k:.5});c.shake(.9);c.jolt(.04);c.poof(w[0],FL+.3,w[1],1.1);for(const [R0,a,y,j] of balls){if(Math.random()>Math.min(1,c.most/340))continue;c.swarm.most=c.most;c.swarm.add('ball',w[0]+Math.cos(a)*R0,FL+y,w[1]+Math.sin(a)*R0,-s.tx*(1+y)*c.rnd(.6,1.5)+c.rnd(-.6,.6)-s.nx*c.rnd(0,.9),c.rnd(.4,2.3),-s.tz*(1+y)*c.rnd(.6,1.5)+c.rnd(-.6,.6)-s.nz*c.rnd(0,.9),{r,c:RAINBOW[j%8],life:5.5,bounce:.55})}}},
draw(v,t){const st=c.stuff,k=smooth(0,.8,t);for(const q of T){if(q.hit)continue;const w=s.at(o,q.a),n=Math.ceil(balls.length*k);for(let i=0;i<n;i++){const [R0,a,y,j]=balls[i],wob=Math.sin(t*2.6+q.i*2)*.05*(y/H)**1.5;st.put('ball',w[0]+Math.cos(a)*R0+s.tx*wob,FL+y,w[1]+Math.sin(a)*R0+s.tz*wob,{s:r,c:RAINBOW[j%8]})}if(k>.95){const wob=Math.sin(t*2.6+q.i*2)*.045,y=FL+H*.86;for(const e of [-1,1]){const x=w[0]-s.nx*.17+s.tx*(wob+e*.075),z=w[1]-s.nz*.17+s.tz*(wob+e*.075);st.put('ball',x,y,z,{s:.05,c:[1,1,1]});st.put('ball',x-s.nx*.038,y+Math.sin(t*3+e)*.008,z-s.nz*.038,{s:.024,c:[.02,.02,.02]})}st.put('cone',w[0]+s.tx*wob,FL+H+.34,w[1]+s.tz*wob,{rx:Math.PI,s:1.2,c:q.i?[1,.4,.7]:[.4,.8,1]})}}
if(t>1.6&&t<6.4){const p=P(t);st.one('beach',p[0],p[2],p[1],Q.mul(yawQ(s.along),Q.axis(1,0,0,-t*4)),.3)}for(const [x,z,p] of fans)person(c,x,z,t<2.4?DO.film:t<5?DO.cheer:DO.argue,p,{s:bump(t,.2,11)+.001});if(t>7&&t<9.6)c.bubble('tower','WHO IS GOING TO PICK THOSE UP?',[fans[0][0],FL+2,fans[0][1]])}
};
},
rain(c){let n=0;return {step(dt,t){if(t<6.3){n+=dt*c.bitsOf(85);const b=c.box;c.swarm.most=c.most;while(n>1){n--;c.swarm.add('ball',c.rnd(b.x0,b.x1),b.top+c.rnd(.2,.9),c.rnd(b.z0,b.z1),0,-1,0,{r:c.rnd(.016,.036),c:ballColor(Math.floor(Math.random()*8)),life:3.6,bounce:.55})}c.sfx('clack',{gap:.16,n:4,long:.16,k:.4})}},draw(v,t){const [x,z]=[1.75,-1.15];person(c,x,z,DO.cheer,.3,{s:bump(t,.5,7.8)+.001});if(t>1.5&&t<4.5)c.bubble('rain','MY UMBRELLA IS FOR SOLIDS ONLY.',[x,FL+2,z])}}},
money(c){let n=0;return {step(dt,t){if(t<6.5){n+=dt*c.bitsOf(38);const b=c.box;c.swarm.most=c.most;while(n>1){n--;c.swarm.add('bill',c.rnd(b.x0,b.x1),b.top+.3,c.rnd(b.z0,b.z1),0,-.4,0,{r:.01,size:1.25,life:7,g:3.2,drag:2.3,flutter:.6,bounce:0,flat:true,spin:3,c:[1,1,1]})}if(Math.random()<dt*2)c.sfx('ding',{gap:.5,k:.25})}},draw(v,t){for(let i=0;i<Math.min(6,c.people(5));i++){const [x,z]=[[2,-1.1],[-2,-1],[1.3,-1.5],[-1.2,-1.5],[2.1,1],[-2.1,.9]][i];person(c,x,z,i%2?DO.cheer:DO.dance,i/7,{s:bump(t,.8,8.8)+.001})}}}},
chalk(c){
const s=c.side(1),[x,z]=s.at(Math.min(.75,s.deep-.4),c.rnd(-.3,.3));let n=0;return {step(dt,t){c.look(x*.8,.2,z*.8,4,.24);if(t>1.2&&t<5.2){c.sfx('squeak',{gap:.5});c.sfx('suck',{gap:.7,k:.2});if(Math.random()<dt*26)c.dust(x+c.rnd(-.2,.2),.72,z+c.rnd(-.2,.2),3,[.3,.55,.95,.6],1.1)}if(!n&&t>5.4){n=1;c.sfx('blast');c.shake(.5);c.dust(x,.8,z,40,[.3,.55,.95,.7],2.6)}},
draw(v,t){const up=smooth(0,.8,t)*smooth(7,6.2,t),st=c.stuff,y=mix(-2.4,.52,up);st.span('stick',[x,y-2.2,z],[x,y,z],.34);st.one('round',x,y,z,undefined,[.15,.1,.15],{uTint:[.35,.55,.85,1]});if(t<5.4){const d=mix(2.6,.33,smooth(.3,1.2,t));st.one('cube',x+Math.sin(t*9)*.03,y+d,z+Math.cos(t*9)*.03,Q.mul(yawQ(Math.sin(t*6)*.9),Q.axis(0,0,1,Math.PI+Math.sin(t*5)*.07)),.58)}for(let i=0;i<Math.min(4,c.people(4));i++){const [a,b]=s.at(.4+i%2*.5,(i-1.5)*.9+(i>1?.6:-.6));person(c,a,b,t<5.4?DO.film:DO.argue,i*.23,{s:bump(t,.3,7)+.001,c:t>5.4?[.3,.5,.95]:null})}}};
},
longcue(c){
const s=c.side(1),y=.66,st=c.stuff,z=-.12,L=1.5,W=Math.min(4.6,Math.max(-s.from,s.to)),hold=[-W*.82,-W*.6,W*.55,W*.8];return {step(dt,t){const m=s.at(z,0);c.look(m[0]*.6,.2,m[1]*.6,4.5,.25);if(t>.6&&t<8)c.sfx('creak',{gap:1.3,k:.4});if(Math.random()<dt*.9&&t<8)c.sfx('boing',{f:95,gap:1,k:.4})},
draw(v,t){const run=t*1.9,k=smooth(8.8,8.2,t),y1=mix(2.9,y,smooth(0,.7,t))+Math.sin(t*3)*.02;for(let i=-4;i<5;i++){const a=i*L+run%L,b=a+L;if(b<-W-1||a>W+1)continue;const p=s.at(z,0),f=q=>[p[0]+s.tx*q,y1,p[1]+s.tz*q];st.span('stick',f(a),f(b),.075*k+.0001)}hold.forEach((a,i)=>{const p=s.at(z+(i%2?.18:-.1),0),x=p[0]+s.tx*a,q=p[1]+s.tz*a;if(!c.onTable(x,q))st.person(x,FL,q,s.along,DO.carry,i*.21,{s:bump(t,.2,8.9)*1.03+.001})});const m=s.at(.45,0);st.person(m[0],FL,m[1],s.along,DO.walk,.4,{rx:-.55,s:bump(t,1,8.4)+.001});if(t>2&&t<5)c.bubble('cue','IS THIS THE END OR THE START?',[...(w=>[w[0],FL+1.95,w[1]])(s.at(z,hold[0]))])}};
},
disco(c,run){
const m=mob(c,110,run.time,{acts:[DO.dance,DO.dance,DO.cheer]}),top=Math.min(1.75,c.box.top-.35);return {
step(dt,t){const k=bump(t,.2,13);c.dim*=mix(1,c.aiming?.8:.55,k);c.app.radio.soft(.06,.5);if(t<12.2)c.sfx('groove',{gap:1.96,bar:Math.floor(t/2)});c.look(0,0,0,5,.3);for(const i of c.onCloth())if(!c.aiming)c.move(i,0,Math.abs(Math.sin(t*6.28+i))*.012*k,0)},
draw(v,t){const k=bump(t,.2,13),y=mix(3.6,top,smooth(0,1.4,t)*smooth(13,11.9,t));c.stuff.one('disco',0,y,-.0,yawQ(t*.7),.62);spots(c,t,c.calm?14:34,k);m.draw(c.stuff,t);for(let i=0;i<7;i++){const a=t*1.1+i*.9;v.halo(Math.cos(a)*.24,y+Math.sin(i*2.1)*.17,Math.sin(a)*.24,.12,[1,1,1],.5*k)}},
glass(v){beams(c,v,this.T||0,6,1,i=>[Math.cos(i/6*TAU)*.12,top-.1,Math.sin(i/6*TAU)*.12])},tick(t){this.T=t}};
},
concert(c,run){const b=c.box,y=Math.min(3.2,b.top);return {step(dt,t){c.dim*=mix(1,c.aiming?.85:.6,bump(t,.1,run.time));c.app.radio.soft(.1,.5);if(t<run.time-1)c.sfx('stage',{gap:1.96,bar:Math.floor(t/2)});c.look(0,.1,-.5,5,.24)},draw(v,t){spots(c,t*.8,20,bump(t,.1,run.time));if(t%3<.03)c.party(c.rnd(-2,2),2.4,-1.6,30)},glass(v){const k=bump(this.T||0,.1,run.time);beams(c,v,(this.T||0)*1.5,10,k*1.2,i=>[(i-4.5)*.62,y,-1.9])},tick(t){this.T=t}}},
quake(c,run){
const f=c.mode.arm(new Force('quake',{a:c.rnd(0,6),b:c.rnd(0,6),k:.8+.3*c.level})),r=scared(c,c.people(12),[0,0],6);return {step(dt,t){if(t<LONG.quake+.2){c.shake(dt*5);c.sfx('rumble',{gap:.8});if(Math.random()<dt*9){const [x,z]=c.spot();c.dust(x,c.box.top,z,3,[.85,.82,.78,.5],.8)}if(Math.random()<dt*3){const [x,z]=c.spot();c.fly('crate',1,[x,c.box.top,z],{up:0,out:.4,size:.6,r:.15,life:4})}}},draw(v,t){r(c.stuff,t)},end(){c.mode.disarm(f)}};
},
zerog(c,run){return float(c,run,'zerog',.17)},
lowg(c,run){return float(c,run,'lowg',.08)},
hole(c){
let best=[0,0],d=-1;for(let i=0;i<40;i++){const x=c.rnd(-.7,.7),z=c.rnd(-.25,.25),q=Math.min(...c.onCloth().map(j=>Math.hypot(c.sim.x[j]-x,c.sim.z[j]-z)),9);if(q>d){d=q;best=[x,z]}}const [x,z]=best,f=c.mode.arm(new Force('hole',{x,z,r:.72,k:3.2+c.level}));for(let i=0;i<c.bitsOf(60);i++){const a=c.rnd(0,TAU),r=c.rnd(.5,2);c.swarm.add(c.chance(.5)?'ball':'flake',x+Math.cos(a)*r,c.rnd(.2,1),z+Math.sin(a)*r,-Math.sin(a)*1.4,0,Math.cos(a)*1.4,{r:.015,size:c.chance(.5)?.015:1,g:0,life:4,c:RAINBOW[i%8]})}
return {step(dt,t){const on=t<LONG.hole+.3;if(on){c.sfx('warp',{gap:1,k:.7});c.shake(dt*1.5);c.look(x,.1,z,3.5,.4);c.pull=p=>{const a=x-p.x,b=.2-p.y,e=z-p.z,q=Math.hypot(a,b,e)||1,k=Math.min(9,1.6/(q*q+.05));p.vx+=a/q*k*dt;p.vy+=b/q*k*dt;p.vz+=e/q*k*dt;if(q<.12)p.t=p.life}}else if(!this.out){this.out=true;c.sfx('boing',{f:90});c.poof(x,.1,z,.6)}},
draw(v,t){const k=smooth(0,.6,t)*smooth(LONG.hole+.35,LONG.hole,t);if(k<=0)return;const g=v.flats;for(let i=0;i<5;i++)g.ring(x,z,(.1+i*.075)*(1+.06*Math.sin(t*5+i)),.011,[[255,150,60],[255,90,160],[150,90,255],[90,120,255],[70,60,140]][i],.85*k*(1-i*.13),{dashes:9+i*5,turn:t*(3.4-i*.5)});g.disc(x,z,.085*k,[0,0,0],1);c.stuff.one('round',x,.13,z,undefined,.082*k,{uTint:[0,0,0,1],uBright:0});v.halo(x,.13,z,.34*k,[.75,.35,1],.75*k)},end(){c.mode.disarm(f)}};
},
floaters(c,run){const n=c.bitsOf(34),l=Array.from({length:n},(_,i)=>{const [x,z]=c.spot();return {x,z,y:c.rnd(-.5,1.6),r:c.rnd(.05,.16),p:c.rnd(0,9),c:RAINBOW[i%8]}});return {step(dt,t){c.sfx('hover',{gap:1.4,k:.3});for(const p of l){p.x+=Math.sin(t*.4+p.p)*dt*.12;p.z+=Math.cos(t*.5+p.p)*dt*.12}},draw(v,t){const k=bump(t,.1,run.time);for(const p of l)c.stuff.put('round',p.x,mix(FL+p.r,p.y+Math.sin(t*.7+p.p)*.15,smooth(0,2,t)*smooth(run.time,run.time-1.6,t)),p.z,{s:p.r*k,c:p.c,yaw:t*.3})}}},
glitch(c,run){
const l=[];let n=-1;const s=c.side(1);return {step(dt,t){c.vhs=true;const i=Math.floor(t/.42);if(i!==n){n=i;c.sfx('glitch',{k:.55});this.w=[c.rnd(-.3,.3),c.rnd(0,.25),c.rnd(-.3,.3),c.rnd(-.25,.25)];if(l.length<36){const [x,z]=c.spot(),k=c.pick(['chair','sofa','crate','trunk','cart','bag']),col=c.pick(PAINT);for(let q=0;q<3;q++)l.push({k,x:x+q*.16*s.tx,z:z+q*.16*s.tz,y:q*.22,c:col,w:c.rnd(0,6)})}}const w=this.w,q=c.aiming?0:1;c.twin(s.nx*(1.1+w[0])*(s.nx?2:1),w[1],s.nz*(1.1+w[2])*1.6,yawQ(w[3]),.97);if(q)for(const j of c.onCloth())if((j+n)%4===0)c.move(j,w[0]*.09,0,w[2]*.09)},
draw(v,t){const k=smooth(run.time,run.time-.4,t)+.001;for(const p of l)c.stuff.put(p.k,p.x,FL+p.y,p.z,{yaw:p.w,c:p.c,s:(p.k==='sofa'?.7:.9)*k})}};
},
merge(c,run){
const b=c.box,l=[];for(let i=0;i<Math.max(9,c.bitsOf(16));i++){const [x,z]=c.spot();l.push({k:['trunk','hoop','frame','shutter','sofa','counter','trunk','cup'][i%8],x,z,w:Math.atan2(-x,-z)+c.rnd(-.4,.4),d:i*.28,c:c.pick(PAINT)})}let n=0;
return {step(dt,t){c.vhs=t<3;if(n<l.length&&t>l[n].d){const p=l[n++];c.sfx('boing',{f:120+n*18,k:.5});c.dust(p.x,FL+.1,p.z,6)}c.look(0,-.1,0,5,.34)},draw(v,t){for(const p of l){const k=smooth(p.d,p.d+.35,t)*smooth(run.time-.1,run.time-.9,t),s={hoop:.8,frame:.8,shutter:.65,sofa:.85,counter:.55,cup:1.5,trunk:1}[p.k]*(k+.14*Math.sin(Math.min(1,k)*Math.PI));if(k<=0)continue;const fly=Math.abs(p.x)>b.x1?0:0;if(['trunk','frame','sofa','cup','shutter'].includes(p.k))c.stuff.put(p.k,p.x,FL+fly,p.z,{yaw:p.w,s,c:p.k==='sofa'?p.c:[1,1,1]});else c.stuff.one(p.k,p.x,FL,p.z,yawQ(p.w),s)}}};
},
furniture(c,run){
const l=Array.from({length:64},(_,i)=>{const [x,z]=c.spot();return {x,z,k:['chair','sofa','chair','crate'][i%4],w:c.rnd(0,TAU),c:PAINT[i%7]}});let n=0;return {step(dt,t){const m=t>run.time-1.6?64:Math.min(64,2**Math.floor(t/.9));if(m>n){n=m;c.sfx('pops',{n:Math.min(12,n)});c.sfx('boing',{f:200+n*4})}},draw(v,t){l.forEach((p,i)=>{if(i>=n)return;const from=Math.ceil(Math.log2(i+1))*.9,k=smooth(from,from+.25,t)*smooth(run.time-i*.012,run.time-.4-i*.012,t);if(k>0)c.stuff.put(p.k,p.x,FL+(p.k==='chair'&&i>30?.44:0),p.z,{yaw:p.w,c:p.c,s:(p.k==='sofa'?.72:.95)*k})})}};
},
copies(c,run){const s=c.side(1),w=s.at(Math.min(s.deep-.1,1.7),0);return {step(dt,t){const k=bump(t,0,run.time);c.look(w[0]*.8,.3,w[1]*.8,4.4,.15);c.sfx('hover',{gap:.5,k:.5*k})},draw(v,t){const k=bump(t,0,run.time);if(k>.02)c.stuff.echo(w[0],.55,w[1],yawQ(s.yaw),3.3*k,1.95*k)},glass(){c.stuff.catch()}}},
toPool(c,run){
const v=c.v,was=[v.fx,v.fxColor,!!c.app.room.under],b=c.box,l=Array.from({length:7},(_,i)=>{const [x,z]=c.spot();return {x,z,i}});return {step(dt,t){const k=bump(t,.2,run.time);this.k=k;v.fx=[1,.55,1,.55*k];v.fxColor=[.5,.95,1];c.mood='water';c.moodK=.5*k;if(t>.5&&!this.u){this.u=true;c.app.radio.under(true)}c.sfx('pops',{gap:1.3,n:6,k:.4});c.look(0,-.1,0,4.8,.4)},
draw(w,t){const y=FL+.5*this.k;w.flats.box((b.x0+b.x1)/2,(b.z0+b.z1)/2,(b.x1-b.x0)/2+.4,(b.z1-b.z0)/2+.4,[70,190,200],.42*this.k,{y});for(const p of l)c.stuff.one('beach',p.x+Math.sin(t*.5+p.i)*.2,y+.12+Math.sin(t*1.6+p.i)*.03,p.z+Math.cos(t*.4+p.i)*.2,Q.euler(Math.sin(t+p.i)*.3,p.i,0),.24*this.k+.001)},end(){v.fx=was[0];v.fxColor=was[1];c.app.radio.under(was[2])}};
},
dark(c,run){const l=Array.from({length:c.calm?3:9},(_,i)=>{const [x,z]=c.spot();return {x,z,y:c.rnd(.2,1),d:c.rnd(.8,4)}});c.sfx('clunk');return {step(dt,t){const k=smooth(0,.35,t)*smooth(run.time,run.time-.5,t);c.dim*=mix(1,c.aiming?.5:.16,k);if(t>1)c.sfx('hover',{gap:1.1,k:.3});if(t>run.time-.5&&!this.b){this.b=true;c.sfx('clunk')}},draw(v,t){for(const p of l){const k=bump(t,p.d,p.d+2);if(k<=0||Math.sin(t*3+p.d*9)>.94)continue;const e=v.eye,a=Math.atan2(e[0]-p.x,e[2]-p.z);for(const s of [-1,1])v.halo(p.x+Math.cos(a)*s*.06,FL+1.3+p.y*.5,p.z-Math.sin(a)*s*.06,.075,[1,.9,.55],.95*k)}}}},
bednoclip(c,run){const s=c.side(1),l=[];for(let i=-3;i<4;i++)l.push([...s.at(Math.min(1.2,s.deep-.15),i*1.02),s.yaw,Math.abs(i)*.12]);return {step(dt,t){const k=bump(t,0,run.time);c.mood='yellow';c.moodK=.42*k;c.sfx('hover',{gap:.5,k:.45});c.dim*=mix(1,.92,k);c.look(0,-.1,0,4,.34);if(t<.9)c.sfx('glitch',{gap:.4,k:.5})},draw(v,t){for(const [x,z,w,d] of l){const k=smooth(d,d+.5,t)*smooth(run.time-d,run.time-d-.5,t);if(k>0)c.stuff.put('plank',x,FL-2.9*(1-k),z,{yaw:w,s:.9})}if(t>2&&t<6){const p=s.at(.5,-.8);c.stuff.person(p[0],FL,p[1],s.yaw,DO.argue,.36,{s:bump(t,2,6)+.001});c.bubble('bed','THIS IS NOT IN THE FLOOR PLAN.',[p[0],FL+2,p[1]])}}}},
shutters(c,run){const s=c.side(1.2),o=Math.min(1.7,s.deep-.1),l=[-1.7,0,1.7].map((a,i)=>({w:s.at(o,a),d:.5+i*.7,i}));return {step(dt,t){for(const p of l)if(!p.h&&t>p.d+.34){p.h=true;c.sfx('crash',{k:.5});c.shake(.5);c.jolt(.02);c.dust(p.w[0],FL+.1,p.w[1],12)}const m=s.at(o,0);c.look(m[0]*.9,.1,m[1]*.9,4.5,.22)},draw(v,t){for(const p of l){const y=(1-clamp((t-p.d)/.34,0,1)**2)*3+smooth(run.time-.8,run.time,t)*3;c.stuff.put('shutter',p.w[0],FL+y,p.w[1],{yaw:s.yaw,s:.72});c.stuff.board('sale'+p.i,(g,w,h)=>{g.fillStyle=['#ffd23e','#ff4f6d','#35d0ff'][p.i];g.fillRect(0,0,w,h);g.fillStyle='#14161c';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h*.34}px sans-serif`;const q=[['CLOSED','FOREVER'],['SALE','-400%'],['BACK IN','5 YEARS']][p.i];g.fillText(q[0],w/2,h*.3);g.fillText(q[1],w/2,h*.7)},p.w[0]-s.nx*.06,FL+y+.85,p.w[1]-s.nz*.06,yawQ(s.yaw),.9,.5,{px:256,glow:1})}}}},
announce(c,run){const def=run.def,l=[...def.say].sort(()=>Math.random()-.5),s=c.side(1),p=s.at(Math.min(1.5,s.deep-.1),0);c.sfx('chime');c.noise.talk(16,{f:170});return {step(dt,t){c.look(p[0]*.85,.55,p[1]*.85,4.4,.15);if(!this.b&&t>2.6){this.b=true;c.shout(l[1],{small:'Attention please'});c.noise.talk(12,{f:170})}},draw(v,t){c.stuff.board('gate',(g,w,h)=>{g.fillStyle='#0b0d12';g.fillRect(0,0,w,h);g.font=`700 ${h*.15}px monospace`;[['08:08','THE 8-BALL','DELAYED'],['08:15','LAS VEGAS','BANKED'],['24:24','TABLE 24Z','BOARDING'],['99:99','EARTH','CANCELLED']].forEach((r,i)=>{g.fillStyle=i===2?'#5fffa0':'#ffd23e';g.fillText(r[0],w*.04,h*(.22+i*.23));g.fillText(r[1],w*.27,h*(.22+i*.23));g.fillText(r[2],w*.68,h*(.22+i*.23))})},p[0],mix(3.3,1.35,bump(t,0,6)),p[1],yawQ(s.yaw),1.9,.75,{glow:1.1})}}},
pcerror(c){const at=[-2.6,.28,-4.5];let n=0;return {step(dt,t){c.look(-1.6,0,-2.4,3.9,.24);if(n<3&&t>.3+n*.7){c.over.error(ERRORS[n===2?6:n],{time:4.5});c.sfx('error',{gap:.2});n++}if(t>2.6&&t<6.4){c.swarm.most=c.most;if(Math.random()<dt*c.bitsOf(34)){c.swarm.add('ball',at[0]+c.rnd(-.3,.3),at[1],at[2],c.rnd(-.7,1.9),c.rnd(1.6,3.6),c.rnd(2.6,5),{r:.0286,c:ballColor(Math.floor(Math.random()*8)),life:4.5,bounce:.6})}c.sfx('pops',{gap:.3,n:3,long:.25})}},draw(v,t){if(t>.3&&t<7)v.halo(at[0],at[1]+.1,at[2]+.1,1.1,t<2.6?[1,.25,.2]:[.3,.6,1],.45)}}},
silence(c,run){const ok=c.app.radio.silence(run.time-.5);if(!ok)return null;c.mode.found('silence');return {}},
wronguniverse(c){c.app.radio.backwards(5.5);c.mode.found('wrong');return {step(dt,t){c.vhs=t<5.5}}},
brainrot(c,run){return storm(c,run,c.level>1?5:4)},
dqbrainrot(c,run){const st=storm(c,run,2);return {...st,step(dt,t){st.step(dt,t);if(Math.random()<dt*9){const b=c.box;c.swarm.add('cone',c.rnd(b.x0,b.x1),c.rnd(.8,2),b.z0,c.rnd(-1,1),c.rnd(1,3),c.rnd(2,5),{size:1.1,r:.06,life:3})}}}}
};
function float(c,run,kind,high){
const f=c.mode.arm(new Force(kind)),T=LONG[kind],n=Math.min(12,c.people(7)),l=Array.from({length:n},()=>({w:c.spot(),p:Math.random(),d:Math.random()*.6,h:c.rnd(.25,1)})),s=Array.from({length:c.bitsOf(12)},(_,i)=>({w:c.spot(),p:i,k:['chair','crate','bag'][i%3],h:c.rnd(.2,1.3),c:c.pick(PAINT)}));c.sfx('warp');
return {step(dt,t){const k=smooth(0,.9,t)*smooth(T+.3,T-.5,t);for(const i of c.onCloth())c.move(i,0,k*high*(.55+.45*Math.sin(t*1.5+i*1.9)),0);c.sfx('hover',{gap:.7,k:.4});c.look(0,.2,0,4.3,.27);if(!this.d&&t>T+.1){this.d=true;c.sfx('clack',{n:9});c.jolt(.02)}},
draw(v,t){const k=smooth(0,1.2,t)*smooth(T+1,T-.3,t),q=bump(t,-.1,run.time);for(const p of l)c.stuff.person(p.w[0],FL+k*p.h,p.w[1],p.p*6+t*.4*k,k>.1?DO.bones:DO.stand,p.p,{rx:k*Math.sin(t*.8+p.p*5)*1.1,s:q+.001});for(const p of s)c.stuff.put(p.k,p.w[0],FL+k*p.h+.05,p.w[1],{yaw:p.p+t*.5*k,rx:k*Math.sin(t*.6+p.p),rz:k*.5*Math.cos(t*.5+p.p),s:.85*q,c:p.c})},end(){c.mode.disarm(f)}};
}
function storm(c,run,most){
let next=0,left=most,word=.4;return {step(dt,t){const m=c.mode.chaos;next-=dt;word-=dt;if(left>0&&next<=0){next=.85;const l=m.events.filter(e=>e.kind==='any'&&e.w>1&&!e.hidden&&!m.refuse(e,{forced:true,by:run}));l.sort(()=>Math.random()-.5);for(const e of l.slice(0,6))if(m.start(e,{forced:true,by:run,quiet:true,counts:run.how.counts!==false&&!run.how.remote})){left--;break}}if(word<0&&t<run.time-1){word=c.calm?2:.9;if(c.set.memes)c.over.meme(c.pick(MEMES),{aiming:c.aiming});c.sfx(c.pick(['airhorn','drop','boing','blast','pops','horns']),{k:.5});if(c.chance(.5)){const b=c.box;c.party(c.rnd(b.x0,b.x1)*.6,1.3,c.rnd(b.z0,b.z1)*.6,40)}if(!c.aiming)c.shake(.4)}},end(){}};
}
return {beams,big,bump,spots,storm,things}});
def('chaos/mouth.js',()=>{
const {Mesh}=$('mesh.js');
const {Shape}=$('gl.js');
const {M4,TAU,clamp,hash}=$('math.js');
const W=.62,pow=(v,p)=>Math.max(0,v)**p;
const upper=x=>.21*(1-pow(Math.abs(x)/W,1.8))-.038*Math.exp(-((x/.065)**2))+.022*Math.exp(-(((Math.abs(x)-.13)/.085)**2)),lower=x=>.27*(1-pow(Math.abs(x)/W,2.2)),seam=x=>.012*Math.cos(x*9)-.006;
function build(){
const m=new Mesh();m.bones=[];
const lip=(u,v)=>{
const a=u*TAU,c=Math.cos(a),s=Math.sin(a),k=Math.min(1,v/.8),X=c*(W+(.5-W)*k),top=s>=0,o=(top?upper(X*.999):-lower(X*.999))*(Math.abs(s)>.02?1:Math.abs(s)/.02),y=(o+(seam(X)+(top?.004:-.004)-o)*(k*k*(3-2*k))),p=pow(1-(X/W)**2,.55);
const swell=(top?.125:.165)*pow(Math.sin(Math.PI*Math.min(1,v*1.02)),.8)*p,crease=.0055*(Math.sin(X*120+Math.sin(X*31)*2)+.6*Math.sin(X*203+1))*Math.sin(Math.PI*k)*p;return [X,y,.02+swell+crease-(v>.8?(v-.8)*.5:0)];
};
m.use('#b8414a',{r:.27,t:'leather',w:.35});m.sheet(lip,210,16);
const from=m.count,put=(w,fn)=>{const a=m.count;fn();for(let i=a;i<m.count;i++)m.bones[i]=Math.round((w+1)*63)};
for(let i=0;i<from;i++){const x=m.pos[i*3],y=m.pos[i*3+1]-seam(x),top=y>=0,o=Math.max(.01,top?upper(x):lower(x)),inner=1-Math.min(1,Math.abs(y)/o),side=clamp((1-(x/.57)**2)*1.9,0,1);m.bones[i]=Math.round(((top?1:-1)*side*(.5+.5*inner)+1)*63)}
put(.66,()=>{for(let i=0;i<10;i++){const x=(i-4.5)*.073,w=i===4||i===5?.076:Math.abs(i-4.5)>3?.058:.064;m.use('#f6efdd',{r:.16});m.box(x,-.015-(Math.abs(i-4.5)===2.5?.014:0),-.07-.5*x*x,w,.15,.05,{bevel:.014})}m.use('#a63c46',{r:.35});m.box(0,.12,-.1,.72,.09,.06,{bevel:.02})});
put(-.8,()=>{for(let i=0;i<10;i++){const x=(i-4.5)*.064;m.use('#efe6d0',{r:.18});m.box(x,-.12,-.085-.5*x*x,.055,.125,.045,{bevel:.012})}m.use('#a63c46',{r:.35});m.box(0,-.19,-.11,.64,.09,.06,{bevel:.02})});
put(-.72,()=>{m.use('#c2525c',{r:.3,t:'leather',w:.3});m.ball(0,-.09,-.2,.25,.055,.22,{sides:22,rows:12});m.use('#a33f4a',{r:.4});m.box(0,-.042,-.2,.012,.012,.3,{bevel:.004})});
const a=m.count;m.use('#1c0508',{r:.9});m.sheet((u,v)=>{const q=u*TAU,r=Math.sin(v*Math.PI/2);return [Math.cos(q)*.5*r,Math.sin(q)*.16*r,-.14-.36*Math.cos(v*Math.PI/2)]},26,7,{both:true});for(let i=a;i<m.count;i++)m.bones[i]=Math.round((clamp(m.pos[i*3+1]/.16,-1,1)*.85+1)*63);
return m;
}
const turn=new Float32Array(16);
function drawMouth(v,x,y,z,q,s,{open=0,wide=0,smile=.3}={}){
let sh=v.meshes.get('chaos mouth');if(!sh){sh=new Shape(v.gpu,build().pack());v.meshes.set('chaos mouth',sh)}
M4.set(turn,x,y,z,q,s,s,s);v.kit('#define MOUTH\n').with({uOwn:1,uModel:turn,uMouth:[open,wide,smile,0]});sh.draw();v.kit();
}
const dropMouth=v=>{const s=v.meshes.get('chaos mouth');if(s){v.gpu.drop(s);v.meshes.delete('chaos mouth')}};
const speak=(t,n)=>{const k=t*7.2;if(t<0||k>n)return .04;const i=Math.floor(k),f=k-i;return .1+Math.sin(f*Math.PI)*(.45+.5*((Math.sin(i*12.9898)*43758.5453)%1+1)%1)};
function parkour(g,w,h,t,style=0){
const C=[['#1b0f3a','#ff5ad0','#35e0ff'],['#07221d','#ffd23e','#5fffa0'],['#2a0d12','#ff8a3a','#ffe27a']][style%3],u=w/16,x=t*6.2,at=i=>hash('roof'+style+i)/4294967296;
g.fillStyle=C[0];g.fillRect(0,0,w,h);g.fillStyle=C[1];g.globalAlpha=.22;g.beginPath();g.arc(w*.72,h*.36,h*.24,0,7);g.fill();for(let i=0;i<9;i++){const p=((i*2.3-x*.18)%18+18)%18-1;g.fillRect(p*u,h*(.42+.3*at(i+90)),u*1.4,h)}g.globalAlpha=1;
const top=i=>h*(.64+.13*at(i)),first=Math.floor((x-5)/8),here=Math.floor(x/8),into=x-here*8;for(let i=first;i<first+4;i++){const a=(i*8-x+4)*u;g.fillStyle='#0a0714';g.fillRect(a,top(i),6.2*u,h);g.fillStyle=C[2];g.fillRect(a,top(i),6.2*u,Math.max(2,h*.014));g.globalAlpha=.5;for(let k=0;k<5;k++)if(at(i*7+k)>.45)g.fillRect(a+(.6+k*1.1)*u,top(i)+h*.1,u*.45,h*.05);g.globalAlpha=1;if(at(i+40)>.35){g.fillStyle=C[1];g.fillRect(a+3*u,top(i)-h*.085,u*.7,h*.085)}}
const jump=(from,long)=>into>from&&into<from+long?Math.sin((into-from)/long*Math.PI):0,box=at(here+40)>.35,j=Math.max(box?jump(2.3,1.9)*.19:0,jump(5.5,2.5)*.22),y0=into>6?top(here)+(top(here+1)-top(here))*Math.min(1,(into-6)/2):top(here),y=y0-j*h,r=j>.02?0:Math.sin(t*19),q=4*u;
g.strokeStyle='#ffffff';g.lineWidth=Math.max(2,h*.026);g.lineCap='round';g.beginPath();const L=(a,b,c,d)=>{g.moveTo(q+a*u,y-b*h);g.lineTo(q+c*u,y-d*h)};L(0,.09,r*.45-.1,0);L(0,.09,-r*.45-.1,0);L(0,.09,.16,.19);L(.14,.17,.5,.14+r*.03);L(.14,.17,-.25,.15-r*.03);g.stroke();g.fillStyle=C[1];g.beginPath();g.arc(q+.24*u,y-.225*h,h*.032,0,7);g.fill();
g.fillStyle='#ffffff';g.font=`700 ${Math.round(h*.085)}px sans-serif`;g.fillText(String(Math.floor(x*10)).padStart(6,'0'),w*.05,h*.13);
}
return {drawMouth,dropMouth,parkour,speak}});
def('chaos/stars.js',()=>{
const {clamp,mix,Q,smooth}=$('math.js');
const {RAIL_TOP}=$('model.js');
const {POCKETS}=$('table.js');
const {DO}=$('crowd.js');
const {SPEECH}=$('chaos/config.js');
const {FL,RAINBOW}=$('chaos/stuff.js');
const {yawQ}=$('chaos/ground.js');
const {drawMouth,speak}=$('chaos/mouth.js');
const {mob,flashes}=$('chaos/people.js');
const {walk}=$('chaos/street.js');
const {big,bump,beams}=$('chaos/things.js');
const PASTEL=[[1,.82,.88],[1,.96,.86],[.72,.9,1],[.8,1,.84],[.55,.36,.26]],shuffle=l=>[...l].sort(()=>Math.random()-.5);
class Talk{
constructor(c,f=140,gap=.9){this.c=c;this.f=f;this.gap=gap;this.t=99;this.n=0;this.text=''}
say(text,o={}){if(!text)return;this.text=text;this.t=0;this.n=clamp(Math.round(text.replace(/[^A-Za-z0-9]/g,'').length/3),2,18);this.c.noise.talk(this.n,{f:this.f,...o})}
step(dt){this.t+=dt}
get long(){return this.n/7.2+this.gap}
get quiet(){return this.t>this.long}
get open(){return speak(this.t,this.n)}
get words(){return this.t<this.long?this.text:''}
}
const facing=(c,x,y,z,k=1)=>{const e=c.v.eye,a=Math.atan2(e[0]-x,e[2]-z)*k,b=Math.atan2(e[1]-y,Math.hypot(e[0]-x,e[2]-z));return Q.mul(yawQ(a),Q.axis(1,0,0,-b*.55))};
function takeover(c,run,{lines=SPEECH.kanye,seat=null,floor=true}={}){
const s=c.side(1.6),st=c.stuff,o=Math.min(1.35,s.deep-.5),T=run.time,P=seat||s.at(o,0),yaw=seat?0:s.yaw,talk=new Talk(c,112,1),say=shuffle(lines).slice(0,3),win=c.chance(.5),from=s.at(o,s.to+.4),out=s.at(o,s.from-.4),crowd=c.people(50)?mob(c,50,T,{acts:[DO.cheer,DO.dance,DO.film,DO.cheer],keep:.5,clear:P}):{l:[],draw(){}},photo=Array.from({length:Math.min(12,c.people(8))},(_,i)=>{const a=(i%2?1:-1)*(1.3+(i>>1)%3*.36),w=seat?[P[0]+a,P[1]+.5+(i>>2)*.35]:s.at(o-.3+(i>>2)*.3,a),x=w[0],z=w[1];return {x,z,p:Math.random(),yaw:Math.atan2(P[0]-x,P[1]-z)}});
const e=c.v.eye,goal=POCKETS.slice().sort((a,b)=>Math.hypot(a.x-e[0],a.z-e[2])-Math.hypot(b.x-e[0],b.z-e[2]))[0],hand=[P[0]-s.nx*.5,FL+1.12,P[1]-s.nz*.5];let n=0,shot=0,done=false;
const ball=t=>{const k=clamp((t-9.3)/1.35,0,1);return [mix(hand[0],goal.x,k),mix(hand[1],win?-.02:RAIL_TOP+.05,k)+Math.sin(k*Math.PI)*.75,mix(hand[2],goal.z,k),k]};
return {
react(kind){if(run.t<8&&talk.t>.8){talk.say(kind==='hit'?'YOU LEARNED THAT FROM ME. YOU ARE WELCOME.':'I WOULD HAVE MADE THAT. I WOULD HAVE MADE IT ART.')}},
step(dt,t){
talk.step(dt);const k=bump(t,1.6,T-.6);if(floor){c.dim*=mix(1,c.aiming?.85:.5,k);c.app.radio.soft(.12,.5);if(t>1.6&&t<T-1.5)c.sfx('stage',{gap:1.96,bar:Math.floor(t/2)})}c.look(P[0]*.9,.42,P[1]*.9,t>9?4.9:4.3,.15);
if(n<3&&t>2.3&&t<8&&talk.quiet)talk.say(say[n++]);if(t>8.3&&!shot){shot=1;talk.say('WATCH THE POCKET. IT WILL MOVE. NOT ME.');c.sfx('gasp')}
if(shot===1&&t>9.3){shot=2;c.sfx('clack',{n:2,long:.03});c.sfx('whoosh')}if(shot===2&&t>10.65){shot=3;if(win){c.sfx('clunk');c.sfx('cheer',{gap:.4});c.party(goal.x,.2,goal.z,70);talk.say(c.pick(SPEECH.kanyeHit))}else{c.sfx('clunk');c.sfx('aww',{gap:.4});c.swarm.add('ball',goal.x,RAIL_TOP+.06,goal.z,Math.sign(goal.x||1)*1.5,2.6,Math.sign(goal.z)*1.7,{r:.05,c:[.95,.85,.2],life:3,bounce:.6});talk.say(c.pick(SPEECH.kanyeMiss))}}
if(!done&&t>T-2.4){done=true;talk.say(SPEECH.kanyeBye[0])}
},
more(d,i){const t=run.t,k=bump(t,1.8,T-.7);if(floor&&k>0)for(let j=0;j<6;j++){const w=s.at(Math.min(s.deep-.3,o+.75),(j-2.5)*.78),y=.35+Math.sin(j*2.3)*.5+Math.sin(t*.8+j)*.14;i=big(d,i,w[0],mix(FL-.5,y,k),w[1],(.2+.07*(j%3))*Math.max(.01,k),Q.mul(yawQ(s.yaw+Math.sin(t*.4+j)*.6),Q.axis(1,0,0,-.9+Math.sin(t*.5+j)*.3)),[8,1,14,3,10,6][j])}if(t>8.4&&t<10.66){const b=t<9.3?[...hand,0]:ball(t);i=big(d,i,b[0],b[1],b[2],.055,Q.axis(1,0,0,-t*9),9)}return i},
draw(v,t){
const k=bump(t,1.5,T-.8);if(floor)st.one('round',P[0],FL+.02,P[1],undefined,[1.15*k+.001,.11*k+.001,1.15*k+.001],{uTint:[.92,.92,.94,1]});if(floor){const w=s.at(Math.min(s.deep-.12,o+1.05),0);st.one('sun',w[0],FL+1.5,w[1],yawQ(s.yaw),1.28*k+.001)}const up=floor?.11*k:0;
let x=P[0],z=P[1],y=yaw,act=seat?DO.sit:talk.words?DO.argue:DO.stand,here=1;if(!seat){const w=walk([[0,...from],[1.9,...P],[T-2,...P],[T,...out]],t);x=w[0];z=w[1];if(w[3]){y=w[2];act=DO.walk}}else here=bump(t,.1,T-.1);if(t>8.3&&t<9.5)act=DO.film;if(shot===3&&t<T-2.2&&win)act=DO.cheer;
st.person(x,FL+up+(seat?.06:0),z,y,act,.5,{kind:'star',s:here*1.05+.001,c:[1,1,1]});if(t>8.3&&t<9.9){const q=t>9.2?.16:0,h=[x-s.nx*.1+s.tx*.28,FL+up+1.14,z-s.nz*.1+s.tz*.28];st.span('stick',[h[0]-s.nx*(.45+q),h[1],h[2]-s.nz*(.45+q)],[h[0]+s.nx*(.75-q),h[1]+.1,h[2]+s.nz*(.75-q)],.026)}
if(talk.words)c.bubble('kanye',talk.words,[x,FL+up+2.12,z],'loud');for(const [i,a] of [[0,-.85],[1,.85]]){const g=[x+(seat?a:s.tx*a),z+(seat?.3:s.tz*a)];st.person(g[0],FL,g[1],y,act===DO.walk?DO.walk:DO.stand,.3+i*.4,{kind:'suit',c:[.06,.06,.08],wear:['shades'],s:here*1.09+.001})}
const q=bump(t,.6,T-.3)+.001;for(const p of photo)st.person(p.x,FL,p.z,p.yaw,DO.film,p.p,{wear:['camera'],s:q});flashes(c,photo,t);crowd.draw(st,t);
},
glass(v){if(floor)beams(c,v,run.t*.7,4,bump(run.t,1.6,T-.8)*1.5,i=>{const w=s.at(o*.9,(i-1.5)*.9);return [w[0],Math.min(2.9,c.box.top-.05),w[1]]})}
};
}
function restaurant(c,run){
const s=c.side(1.6),st=c.stuff,o=Math.min(1.8,s.deep-.45),T=run.time,C=s.at(o,0),talk=new Talk(c,190,1),n=Math.max(3,Math.min(7,c.people(5))),q=yawQ(s.yaw);let k1=0,line=0;
return {
step(dt,t){
talk.step(dt);c.look(C[0]*.8,.42,C[1]*.8,4.9,.17);if(t>.8&&t<T-.9)c.skin='icecream';if(k1===0&&t>.1){k1=1;c.sfx('rumble');c.sfx('ding');c.shake(.5);c.dust(C[0],FL+.1,C[1],26,[1,.9,.92,.5],2)}
if(line===0&&t>1.6){line=1;talk.say(SPEECH.dq[0])}if(line===1&&t>4.6){line=2;talk.say(SPEECH.dq[2])}if(line===2&&t>7.4){line=3;talk.say(SPEECH.dq[1])}if(line===3&&t>9.6){line=4;talk.say(SPEECH.dq[3]);c.sfx('error')}
if(t>1.4&&t<9&&Math.random()<dt*2.6){const w=s.at(o-.4,c.rnd(-1.4,1.4));c.sfx('boing',{gap:.4,k:.5});c.swarm.add('cone',w[0],FL+1.2,w[1],-s.nx*c.rnd(1,3)+s.tx*c.rnd(-1.5,1.5),c.rnd(2.4,4),-s.nz*c.rnd(1,3)+s.tz*c.rnd(-1.5,1.5),{size:1.15,r:.05,life:4,c:c.pick(PASTEL),bounce:.3})}
if(t>9.6&&t<12.8){c.sfx('machine',{gap:.24});c.sfx('squelch',{gap:.3});c.shake(dt*2);if(Math.random()<dt*c.bitsOf(40)){const a=c.chance(.5)?-1.1:-.35,w=s.at(o-.35,a*(s.nx?1:1));c.swarm.add('blob',w[0],FL+1.35,w[1],-s.nx*c.rnd(1.5,4.6)+s.tx*c.rnd(-2,2),c.rnd(1.4,4.2),-s.nz*c.rnd(1.5,4.6)+s.tz*c.rnd(-2,2),{size:c.rnd(.03,.08),r:.04,c:c.pick(PASTEL),life:4,bounce:.15})}}else if(t<9.6)c.sfx('machine',{gap:2.2,k:.5})
},
draw(v,t){
const up=smooth(0,1.2,t)*smooth(T,T-1.2,t),y=FL-2.7*(1-up),bad=t>9.6&&t<12.8?Math.sin(t*53)*.012:0;st.one('counter',C[0]+bad,y,C[1],q);st.board('dq',(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d2232a';g.beginPath();g.roundRect(w*.03,h*.07,w*.94,h*.86,h*.2);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h*.5}px sans-serif`;g.fillText('DQ',w*.2,h*.53);g.font=`700 ${h*.2}px sans-serif`;g.fillText('NOW OWNS',w*.65,h*.38);g.fillText('THIS TABLE',w*.65,h*.66)},C[0]-s.nx*.05,y+2.3,C[1]-s.nz*.05,q,3.2,.72,{glow:1.5});
for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.62,w=s.at(o+(i%2?.48:-.62),a),act=t>9.6&&t<12.8?DO.run:i%3===0?DO.carry:i%3===1?DO.dance:DO.cheer;st.person(w[0],y,w[1],s.yaw+(act===DO.run?Math.sin(t*3+i)*1.4:0),act,i/7,{c:[.85,.14,.18],wear:['cap','apron'],wc:[1,1,1],s:up*.98+.001})}
const f=t<5?0:t<5.8?smooth(5,5.8,t):t<8.2?1:1-smooth(8.2,9,t),w=s.at(o-1.15>.35?o-1.15:.35,1.35);st.put('cup',w[0],y+.05+f*1.66*1.05,w[1],{yaw:s.yaw,rx:f*Math.PI,s:2.05*up+.001});if(t>6.2&&t<8)c.bubble('cup','NOT ONE DROP. PROBABLY GLUE.',[w[0],FL+2.1,w[1]]);if(talk.words)c.bubble('dq',talk.words,[C[0]-s.tx*.6,FL+2.1,C[1]-s.tz*.6],'red');
}
};
}
function mouth(c,run,{size=1.45,places=null,lines=SPEECH.mouth,spit=true,many=false,pitch=.16}={}){
const s=c.side(1.3),o=Math.min(1.15,s.deep-.25),T=run.time,talk=new Talk(c,92,.8),say=shuffle(lines);let n=0,along=0,scream=0,smile=.35,next=4.5,puff=0,P=[0,1,0];
const small=Array.from({length:many||c.level>1.6?4:0},(_,i)=>({a:i*1.57,f:i*.37}));
const one=(v,x,y,z,z0,k=0,tilt=0,yaw=null)=>{const a=scream>0?Math.min(1,.5+scream):puff>0?.45:speak(talk.t-k,talk.n),w=scream>0?.1:puff>0?-.8:Math.sin(talk.t*9+k*7)*.35*(talk.words?1:0);drawMouth(v,x,y,z,Q.mul(yaw===null?facing(c,x,y,z):yawQ(yaw),Q.axis(0,0,1,Math.sin(run.t*1.3+k*9)*.07+tilt)),z0,{open:a,wide:w,smile:scream>0?-.7:smile+.15*Math.sin(run.t*.9+k)})};
return {
react(kind){if(kind==='miss'){scream=1;smile=-.3;talk.say(c.pick(SPEECH.mouthMiss));c.sfx('roar',{k:.35});c.shake(.5)}else{smile=.9;talk.say(c.pick(SPEECH.mouthHit));c.sfx('gulp')}},
step(dt,t){
talk.step(dt);scream=Math.max(0,scream-dt*.9);puff=Math.max(0,puff-dt);const sim=c.sim,x=sim.on(0)?sim.x[0]:0,z=sim.on(0)?sim.z[0]:0;along=mix(along,clamp((s.tx*x+s.tz*z)*.85,-1,1),1-Math.exp(-2.2*dt));const w=s.at(o,along),k=bump(t,.1,T-.1);P=[w[0],mix(-1.9,.98+Math.sin(t*1.1)*.07,k),w[1]];
if(t>1.2&&t<T-2&&talk.quiet&&scream<=0)talk.say(say[n++%say.length]);if(!places)c.look(P[0]*.9,.35,P[2]*.9,4,.2);else c.look((places[0][0]+places[places.length-1][0])/2,places[0][1]-.2,places[0][2]+.4,3.6,pitch);
next-=dt;if(spit&&next<0&&t<T-1.5){next=c.rnd(2.6,4.2);puff=.5;const at=places?c.pick(places):P,e=c.v.eye,a=Math.atan2(e[0]-at[0],e[2]-at[2]);c.sfx('squelch');c.sfx('pops',{n:5,long:.2});c.fly('ball',14,at,{up:1.6,out:.8,spread:.1,dir:[Math.sin(a)*2.6,.6,Math.cos(a)*2.6],r:.03,life:4,color:i=>RAINBOW[i%8]})}
},
draw(v,t){
const k=bump(t,.1,T-.1);if(places)for(const [i,p] of places.entries()){one(v,p[0],p[1],p[2],(p[3]||size)*k+.001,i*.06,0,p[4]??null);if(p[5])c.stuff.board('dark',(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.6);q.addColorStop(0,'#3a0714');q.addColorStop(1,'#0c0206');g.fillStyle=q;g.fillRect(0,0,w,h)},p[0]-Math.sin(p[4])*.085,p[1],p[2]-Math.cos(p[4])*.085,yawQ(p[4]),p[5]*k+.001,p[6]*k+.001,{px:64})}else{one(v,...P,size*(.3+.7*k));v.halo(P[0],P[1],P[2]-.0,1.6,[1,.35,.4],.16*k)}
for(const m of small){const a=m.a+t*.7,x=P[0]+Math.cos(a)*1.5,y=P[1]+.25+Math.sin(a*1.7)*.45,z=P[2]+Math.sin(a)*.5+(s.nz*-.3);one(v,x,y,z,.42*k+.001,m.f)}
if(talk.words){const p=places?places[Math.floor(n%places.length)]:P;c.bubble('mouth',talk.words,[p[0],p[1]+(places?.34:size*.36),p[2]],'loud')}
}
};
}
const stars={
kanye:(c,run)=>takeover(c,run),
kanye0:(c,run)=>takeover(c,run,{lines:['THIS CARPET. NOBODY DRY THIS CARPET.','SIX HUNDRED MILLION SQUARE MILES AND ONE WALLPAPER. THAT IS FOCUS.','THE LIGHTS HUM IN B FLAT. I RESPECT THAT.','I AM NOT LOST. THE EXIT IS LOST.'],floor:true}),
gamerkanye:(c,run)=>takeover(c,run,{seat:[-2.6,-3.75],floor:false,lines:['CHAT, IS THIS REAL? IS THIS FELT?','WHO PUT FOUR MONITORS HERE? I NEED FIVE.','I JUST WON A GAME THAT WAS NOT RUNNING.','THIS CHAIR HAS MORE BUTTONS THAN I HAVE PLANS.']}),
dq:restaurant,
mouth:(c,run)=>mouth(c,run),
mouths(c,run){const s=c.side(1.2),o=Math.min(1.1,s.deep-.25);return mouth(c,run,{places:[-1.5,-.5,.5,1.5].map((a,i)=>{const w=s.at(o,a);return [w[0],.55+(i%2)*.4,w[1],.72]}),lines:['TWO CONES. NO. NINE CONES.','IS THE 2-BALL VANILLA?','EXTRA SPRINKLES ON THE CUE BALL, PLEASE.','WE HAVE BEEN OPEN ALL DAY.']})},
wallmouth(c,run){const s=c.side(1),w=s.at(Math.min(s.deep-.12,2.6),0),at=[w[0],.35,w[1],Math.min(2.4,1.5+s.deep*.25),s.yaw];const m=mouth(c,run,{places:[at],lines:['EXCUSE ME. ARE YOU THE PLUMBER?','I HAVE BEEN WALLPAPER SINCE 1988.','THE CARPET TOLD ME EVERYTHING.','ONE SMALL BLIZZARD, PLEASE. TO GO. I CANNOT GO.']}),draw=m.draw;m.draw=(v,t)=>{const k=bump(t,0,run.time);c.stuff.one('round',at[0]+s.nx*.2,at[1],at[2]+s.nz*.2,yawQ(s.yaw),[.8*at[3]*k+.001,.44*at[3]*k+.001,.2],{uTint:[.72,.6,.28,1]});draw(v,t)};return m},
monitormouth(c,run){return mouth(c,run,{spit:false,pitch:.34,places:[[-2.75,.29,-4.76,.6,0,.84,.47],[-1.88,.27,-4.69,.5,-.42,.68,.42],[-3.44,.41,-4.69,.3,.4,.38,.68],[-2.75,.79,-4.84,.52,0,.86,.37]],lines:['YOUR FRAME RATE TASTES LIKE SIXTY.','WE ARE FOUR MOUTHS. WE SHARE ONE MOUSE.','CLOSE THE TAB. I DARE YOU.','THIS MEETING COULD HAVE BEEN A BANK SHOT.']})},
icecream(c){let n=0;return {step(dt,t){if(t<6.6){n+=dt*c.bitsOf(26);c.sfx('squelch',{gap:.35,k:.5});c.sfx('machine',{gap:.7,k:.4});const b=c.box;while(n>1){n--;const a=c.chance(.5)?-1:1;c.swarm.add(c.chance(.4)?'cone':'blob',a*b.x1*.9,c.rnd(.2,1.1),c.rnd(b.z0,b.z1)*.8,-a*c.rnd(2,6),c.rnd(2,4.4),c.rnd(-1.5,1.5),{size:null,r:.05,life:3.6,c:c.pick(PASTEL),bounce:.2});const p=c.swarm.list[c.swarm.list.length-1];if(p)p.size=p.kind==='cone'?1.1:c.rnd(.03,.075)}}}}}
};
return {Talk,stars}});
def('chaos/local.js',()=>{
const {clamp,mix,Q,TAU,smooth}=$('math.js');
const {DO}=$('crowd.js');
const {FL}=$('chaos/stuff.js');
const {bump}=$('chaos/things.js');
const {PAINT}=$('chaos/street.js');
const person=(c,x,z,act,p,o)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),act,p,o);
const pour=(c,rate,from,until,make)=>{let n=0;return (dt,t)=>{if(t<from||t>until)return;n+=dt*c.bitsOf(rate);c.swarm.most=c.most;while(n>1){n--;const [kind,a,v,o]=make();c.swarm.add(kind,...a,...v,o)}}};
const crowd=(c,n,act,t,end)=>{for(let i=0;i<Math.min(n,c.people(n));i++){const [x,z]=[[2,-1.15],[-2,-1.1],[1.25,-1.5],[-1.25,-1.5],[2.15,1],[-2.15,.9]][i%6];person(c,x,z,act[i%act.length],i/7,{s:bump(t,.5,end)+.001})}};
const beside=(c,a,b,far=.25)=>{if(c.chance(far))return c.spot();const [x,z]=c.ring(c.rnd(0,1),c.rnd(a,b)),q=c.box;return [clamp(x,q.x0,q.x1),clamp(z,q.z0,q.z1)]};
const clear=(v,x,y,z)=>smooth(1,1.9,Math.hypot(x-v.eye[0],y-v.eye[1],z-v.eye[2]));
const local={
records(c){
const at=[1.9,.3,-4.2],run=pour(c,15,.9,6.6,()=>['record',at,[c.rnd(-2.6,1.2),c.rnd(1.4,3.4),c.rnd(2.2,5.4)],{size:c.rnd(.8,1.1),r:.02,life:5,g:5,drag:.5,bounce:.25,flat:true,spin:9,c:c.pick(PAINT)}]);
return {step(dt,t){run(dt,t);if(t>.9&&t<6.6){c.sfx('whoosh',{gap:.42,k:.45});c.sfx('pops',{gap:.9,n:3,k:.4})}if(t<.9)c.sfx('machine',{gap:.5,k:.6});c.look(.9,.05,-1.9,4.3,.24)},draw(v,t){v.halo(...at,.75*bump(t,0,7),[1,.55,.2],.5+.2*Math.sin(t*9*(c.calm?.2:1)));crowd(c,4,[DO.cheer,DO.dance],t,8);if(t>2&&t<5.5)c.bubble('juke','NOT MY FIRST PRESSING!',[2,FL+2,-1.15])}};
},
tokens(c){
const s=c.side(1.2),o=Math.min(2.6,s.deep-.15),l=[-1.9,-.65,.65,1.9].map(a=>s.at(o,a)),run=pour(c,60,.5,6.2,()=>{const w=c.pick(l);return ['token',[w[0],FL+.75,w[1]],[-s.nx*c.rnd(1.2,5.4)+s.tx*c.rnd(-1.4,1.4),c.rnd(.8,2.6),-s.nz*c.rnd(1.2,5.4)+s.tz*c.rnd(-1.4,1.4)],{size:1.35,r:.014,life:5.4,bounce:.42,flat:true,spin:12}]});
return {step(dt,t){run(dt,t);if(t>.5&&t<6.2){c.sfx('ding',{gap:.13,k:.35});c.sfx('rattle',{gap:.4,k:.4})}const m=s.at(o*.6,0);c.look(m[0],-.2,m[1],4.2,.26)},draw(v,t){const k=bump(t,.1,6.6);for(const [i,w] of l.entries())v.halo(w[0],FL+1.1,w[1],.5*k,[[1,.3,.6],[.3,.8,1],[1,.8,.2],[.5,1,.4]][i],.55);crowd(c,4,[DO.cheer,DO.argue],t,7.6)}};
},
food(c){
const b=c.box,K=[['pizza',1,.02,[1,1,1]],['ball',.045,.045,[.86,.12,.1]],['milk',1,.05,[1,1,1]],['blob',.05,.04,[.95,.86,.55]]],run=pour(c,26,.5,6.8,()=>{const a=c.chance(.5)?-1:1,[k,size,r,col]=c.pick(K);return [k,[a*b.x1*.72,c.rnd(-.1,.5),c.rnd(b.z0,b.z1)*.55],[-a*c.rnd(3,6.4),c.rnd(2.2,4.4),c.rnd(-1.4,1.4)],{size,r,c:col,life:4,bounce:.2,spin:8}]});
return {step(dt,t){run(dt,t);if(t<6.8){c.sfx('squelch',{gap:.32,k:.45});c.sfx('whoosh',{gap:.5,k:.3})}c.look(0,.1,0,4.6,.24)},draw(v,t){crowd(c,6,[DO.cheer,DO.argue,DO.cheer],t,8);if(t>.5&&t<3.4)c.bubble('food','FOOD FIGHT!',[-2,FL+2,-1.1]);if(t>4&&t<7)c.bubble('food2','THAT WAS MY HOMEWORK.',[2,FL+2,-1.15])}};
},
pipe(c,run){
const at=[-1.5,1.3,-3.75],go=pour(c,90,1,7,()=>['blob',[at[0]+c.rnd(-.06,.06),at[1],at[2]],[c.rnd(-1,2.2),c.rnd(-.4,1.3),c.rnd(1.8,4.4)],{size:c.rnd(.02,.05),r:.03,c:c.pick([[.45,.75,1],[.6,.86,1],[.3,.62,.95]]),life:2.2,bounce:.1}]);c.sfx('clunk');
return {step(dt,t){go(dt,t);if(t<1)c.sfx('rattle',{gap:.2,k:.7});else if(t<7){c.sfx('hover',{gap:.35,k:.6});c.shake(dt*.8)}c.look(-.6,.1,-1.7,4.2,.2)},draw(v,t){const k=smooth(1,5,t)*smooth(run.time,run.time-1.4,t);if(k>0){v.flats.disc(-.9,-2.9,2.1*k,[70,140,190],.45,{y:FL+.006});v.flats.ring(-.9,-2.9,2.1*k*(.5+.5*((t*.5)%1)),.012,[200,235,255],.4*(1-(t*.5)%1),{y:FL+.008})}crowd(c,2,[DO.argue],t,8.4);if(t>1.6&&t<5)c.bubble('pipe','WHO TOUCHED THE BIG PIPE?',[2,FL+2,-1.15])}};
},
capsules(c){
const s=c.side(1.2),o=Math.min(2.4,s.deep-.15),run=pour(c,26,.7,6.2,()=>{const w=s.at(o,c.rnd(-2.2,2.2)),big=c.chance(.35);return [big?'plush':'capsule',[w[0],FL+1.3,w[1]],[-s.nx*c.rnd(.8,2.9)+s.tx*c.rnd(-.9,.9),c.rnd(1,2.8),-s.nz*c.rnd(.8,2.9)+s.tz*c.rnd(-.9,.9)],{size:big?.85:1,r:big?.1:.05,c:c.pick(PAINT),life:4.8,bounce:big?.35:.55,spin:5}]});
return {step(dt,t){run(dt,t);if(t<.7)c.sfx('machine',{gap:.3,k:.6});else if(t<6.2){c.sfx('boing',{gap:.5,k:.35});c.sfx('pops',{gap:.35,n:3,k:.35})}const m=s.at(o*.6,0);c.look(m[0],0,m[1],4.3,.24)},draw(v,t){crowd(c,5,[DO.cheer,DO.dance],t,7.8);if(t>2&&t<5.4)c.bubble('claw','I GOT ONE! I GOT FORTY!',[-2,FL+2,-1.1])}};
},
dice(c,run){
const l=Array.from({length:Math.max(4,Math.min(9,c.bitsOf(7)))},(_,i)=>{const to=beside(c,.45,1.05,0),b=c.box,a=Math.atan2(to[1],to[0]);return {to,from:[clamp(to[0]+Math.cos(a)*2,b.x0,b.x1),clamp(to[1]+Math.sin(a)*2,b.z0,b.z1)],d:.25+i*.38,n:[c.pick([0,1,2,3]),c.pick([0,1,2,3])],w:c.rnd(0,TAU),s:c.rnd(.34,.5),c:i%2?[1,1,1]:[.95,.16,.2],hops:0}});
return {step(dt,t){for(const p of l){const u=clamp((t-p.d)/1.7,0,1),h=Math.floor(u*3.5);if(u>0&&u<1&&h>p.hops){p.hops=h;c.sfx('clack',{n:2,k:.8-.15*h});c.jolt(.008);c.shake(.18)}}c.look(0,-.1,0,4.7,.3)},
draw(v,t){for(const p of l){const u=clamp((t-p.d)/1.7,0,1);if(t<p.d)continue;const e=1-(1-u)**2,k=smooth(run.time,run.time-.6,t),y=FL+.02+Math.abs(Math.cos(u*Math.PI*3.5))*(1-u)**1.4*1.5;c.stuff.put('die',mix(p.from[0],p.to[0],e),y+p.s*.5,mix(p.from[1],p.to[1],e),{yaw:p.w,rx:(1-e)*9+p.n[0]*Math.PI/2,rz:(1-e)*7+p.n[1]*Math.PI/2,s:p.s*k,c:p.c})}crowd(c,3,[DO.cheer,DO.argue],t,run.time-.6);if(t>3&&t<6)c.bubble('dice','WE ONLY PLAY FOR FUN HERE.',[2,FL+2,-1.15])}};
},
lanterns(c,run){
const b=c.box,l=Array.from({length:Math.max(8,c.bitsOf(26))},(_,i)=>{const [x,z]=beside(c,.3,1.1);return {x,z,d:c.rnd(0,3.4),v:c.rnd(.32,.55),p:c.rnd(0,9),s:c.rnd(.8,1.25),c:i%3?[.95,.16,.14]:[1,.66,.2]}});
return {step(dt,t){c.sfx('chime',{gap:3.2,k:.35});c.look(0,.35,0,4.8,.16)},draw(v,t){for(const [i,p] of l.entries()){const u=t-p.d;if(u<0)continue;const y=FL+.25+u*p.v,k=smooth(0,.5,u)*smooth(b.top+.1,b.top-.5,y)*smooth(run.time,run.time-1.2,t);if(k<=0)continue;const x=p.x+Math.sin(u*.8+p.p)*.14,z=p.z+Math.cos(u*.6+p.p)*.14,f=clear(v,x,y,z);if(f<=0)continue;c.stuff.put('lantern',x,y,z,{yaw:p.p+u*.3,rx:.06*Math.sin(u+p.p),s:p.s*k*f,c:p.c});if(i<10)v.halo(x,y+.14,z,.42*k*p.s,[1,.5,.2],.34*k)}crowd(c,3,[DO.stand,DO.cheer],t,run.time-.5)}};
},
fish(c,run){
const n=Math.max(8,c.bitsOf(34)),l=Array.from({length:n},(_,i)=>({u:i/n*.55+c.rnd(-.02,.02),g:c.rnd(.35,1.15),y:c.rnd(-.25,1.1),p:c.rnd(0,9),s:c.rnd(.55,1.1),c:c.pick([[1,.5,.1],[1,.82,.15],[.2,.6,1],[.95,.3,.45],[.35,.9,.7]])}));let big=-.12;const air=pour(c,20,.3,8.6,()=>{const [x,z]=c.spot();return ['ball',[x,FL+.1,z],[0,.5,0],{size:c.rnd(.012,.035),r:.01,g:-.7,drag:.5,flutter:.25,life:3.4,bounce:0,c:[.72,.92,1]}]});
return {step(dt,t){air(dt,t);for(const p of l)p.u+=dt*.075;big+=dt*.06;c.mood='water';c.moodK=.22*bump(t,.1,run.time);c.sfx('pops',{gap:1,n:5,k:.35});c.look(0,.15,0,4.6,.2)},draw(v,t){const k=bump(t,.1,run.time);for(const p of l){const [x,z,w]=c.ring(p.u,p.g);c.stuff.put('fish',x,p.y+Math.sin(t*1.3+p.p)*.1,z,{yaw:w+.22*Math.sin(t*7+p.p),s:p.s*k,c:p.c})}const [x,z,w]=c.ring(big,1),y=.55+Math.sin(t*.9)*.08;c.stuff.put('fish',x,y,z,{yaw:w+.1*Math.sin(t*3),s:4.2*k,c:[.5,.66,.86]});const q=t<4?'IS THE CUE BALL AN EGG?':'DO YOU EVEN SWIM?';if(t>1&&t<8&&Math.floor(t)%4!==3)c.bubble('fish',q,[x,y+.45,z])}};
},
eyes(c,run){
const l=Array.from({length:c.calm?8:Math.max(9,c.bitsOf(24))},()=>{const [x,z]=beside(c,.5,1.4);return {x,z,y:c.rnd(-.1,1.3),d:c.rnd(.1,2.6),p:c.rnd(0,9),s:c.rnd(.1,.24)}});
return {step(dt,t){c.sfx('squelch',{gap:1.5,k:.25});c.sfx('hover',{gap:.9,k:.35});c.dim*=mix(1,c.aiming?.8:.55,bump(t,.2,run.time));c.look(0,.25,0,4.7,.16)},draw(v,t){const s=c.sim,cue=s.on(0)?[s.x[0],0,s.z[0]]:[0,0,0],near=!c.aiming;for(const p of l){const wink=Math.sin(t*1.1+p.p*3)>.965?.15:1,k=smooth(p.d,p.d+.3,t)*smooth(run.time-p.d*.2,run.time-.4-p.d*.2,t)*wink*clear(v,p.x,p.y,p.z);if(k<=0)continue;const q=near&&Math.sin(t*.7+p.p)>-.2?v.eye:cue,dx=q[0]-p.x,dy=q[1]-p.y,dz=q[2]-p.z;c.stuff.put('eye',p.x,p.y,p.z,{yaw:Math.atan2(dx,dz),rx:-Math.atan2(dy,Math.hypot(dx,dz)),s:p.s*k})}}};
}
};
return {local}});
def('show/clay.js',()=>{
const {clamp}=$('math.js');
const prepare=l=>{const o={bone:l.bone,k:l.k??.04,cut:!!l.cut};if(l.c){o.ball=true;[o.x,o.y,o.z]=l.c;[o.rx,o.ry,o.rz]=Array.isArray(l.r)?l.r:[l.r,l.r,l.r];o.min=Math.min(o.rx,o.ry,o.rz);o.tilt=l.tilt||0;o.co=Math.cos(o.tilt);o.si=Math.sin(o.tilt)}
else{[o.x,o.y,o.z]=l.a;o.dx=l.b[0]-l.a[0];o.dy=l.b[1]-l.a[1];o.dz=l.b[2]-l.a[2];o.ll=o.dx*o.dx+o.dy*o.dy+o.dz*o.dz||1e-9;o.ra=l.ra;o.rb=l.rb??l.ra;o.flat=l.flat||1}return o};
function lump(o,x,y,z){
x-=o.x;y-=o.y;z-=o.z;
if(o.ball){if(o.tilt){const t=x*o.co+y*o.si;y=y*o.co-x*o.si;x=t}const a=x/o.rx,b=y/o.ry,c=z/o.rz,k0=Math.sqrt(a*a+b*b+c*c);if(k0<1e-6)return -o.min;const p=a/o.rx,q=b/o.ry,s=c/o.rz;return k0*(k0-1)/Math.sqrt(p*p+q*q+s*s)}
let h=(x*o.dx+y*o.dy+z*o.dz)/o.ll;h=h<0?0:h>1?1:h;x-=o.dx*h;y-=o.dy*h;z=(z-o.dz*h)*o.flat;return Math.sqrt(x*x+y*y+z*z)-(o.ra+(o.rb-o.ra)*h);
}
class Clay{
constructor(lumps){this.l=lumps.map(prepare)}
at(x,y,z){let d=1e3;for(const o of this.l){const e=lump(o,x,y,z);if(o.cut){const h=Math.max(o.k-Math.abs(-e-d),0)/o.k;d=Math.max(d,-e)+h*h*o.k*.25;continue}if(e>d+o.k)continue;const h=Math.max(o.k-Math.abs(d-e),0)/o.k;d=(d<e?d:e)-h*h*o.k*.25}return d}
slope(x,y,z,e=.003){const p=this.at(x+e,y-e,z-e),q=this.at(x-e,y-e,z+e),r=this.at(x-e,y+e,z-e),s=this.at(x+e,y+e,z+e),a=p-q-r+s,b=r+s-p-q,c=q+s-p-r,l=Math.sqrt(a*a+b*b+c*c)||1;return [a/l,b/l,c/l,l/(4*e)]}
*skin(box,cell){
const a=box[0].map(v=>v-cell),b=box[1],B=4,n=[0,1,2].map(k=>Math.ceil((b[k]-a[k])/cell/B)*B+1),[X,Y,Z]=n,f=new Float32Array(X*Y*Z).fill(1),half=B*cell*.5,far=Math.sqrt(3)*half*1.15,reach=2*(far+cell*1.4)+.05,all=this.l,blocks=[];let time=performance.now();const slow=()=>{const n=performance.now();if(n-time<7)return false;time=n;return true};
for(let k=0;k<Z-1;k+=B)for(let j=0;j<Y-1;j+=B)for(let i=0;i<X-1;i+=B){
const x=a[0]+i*cell+half,y=a[1]+j*cell+half,z=a[2]+k*cell+half,d=this.at(x,y,z),deep=Math.abs(d)>far;if(deep&&d>0)continue;
if(!deep){this.l=all.filter(o=>lump(o,x,y,z)<(o.cut?reach:d+reach+o.k));blocks.push([i,j,k,this.l])}
for(let c=k;c<=k+B;c++)for(let q=j;q<=j+B;q++)for(let p=i;p<=i+B;p++){const u=(c*Y+q)*X+p;if(deep){if(f[u]===1)f[u]=-1}else if(f[u]===1||f[u]===-1)f[u]=this.at(a[0]+p*cell,a[1]+q*cell,a[2]+c*cell)||1e-9}
this.l=all;if(slow())yield .4*k/Z;
}
const id=new Int32Array(X*Y*Z).fill(-1),pos=[],own=[],tri=[],v=new Float32Array(8);
for(const [i0,j0,k0,l] of blocks)for(let k=k0;k<k0+B;k++)for(let j=j0;j<j0+B;j++)for(let i=i0;i<i0+B;i++){
const u=(k*Y+j)*X+i;let m=0;for(let q=0;q<8;q++){v[q]=f[u+(q&1)+(q&2?X:0)+(q&4?X*Y:0)];if(v[q]<0)m++}if(!m||m===8)continue;
let x=0,y=0,z=0,c=0;for(let e=0;e<24;e+=2){const p=EDGES[e],q=EDGES[e+1];if((v[p]<0)===(v[q]<0))continue;const t=v[p]/(v[p]-v[q]);x+=(p&1)*(1-t)+(q&1)*t;y+=(p>>1&1)*(1-t)+(q>>1&1)*t;z+=(p>>2&1)*(1-t)+(q>>2&1)*t;c++}
id[u]=own.length;own.push(l);pos.push(a[0]+(i+x/c)*cell,a[1]+(j+y/c)*cell,a[2]+(k+z/c)*cell);
}
if(slow())yield .42;const next=[[1,X,X*Y],[X,X*Y,1],[X*Y,1,X]];
for(const [i0,j0,k0] of blocks)for(let k=k0||1;k<k0+B;k++)for(let j=j0||1;j<j0+B;j++)for(let i=i0||1;i<i0+B;i++){
const u=(k*Y+j)*X+i,s=f[u]<0;for(const [d,e,g] of next){if((f[u+d]<0)===s)continue;const p=id[u-e-g],q=id[u-g],r=id[u],t=id[u-e];if(p<0||q<0||r<0||t<0)continue;if(s)tri.push(p,q,r,p,r,t);else tri.push(p,r,q,p,t,r)}
}
const N=own.length,nor=new Float32Array(N*3);for(let i=0;i<N;i++){
this.l=own[i];for(let k=0;k<2;k++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],d=this.at(x,y,z),s=this.slope(x,y,z),m=clamp(d/Math.max(s[3],.4),-cell*.6,cell*.6);pos[i*3]-=s[0]*m;pos[i*3+1]-=s[1]*m;pos[i*3+2]-=s[2]*m}
const s=this.slope(pos[i*3],pos[i*3+1],pos[i*3+2]);nor[i*3]=s[0];nor[i*3+1]=s[1];nor[i*3+2]=s[2];this.l=all;if(i%40===0&&slow())yield .45+.55*i/N;
}
return {pos,nor,tri,own,count:N};
}
open(x,y,z,n,near=this.l){const all=this.l;this.l=near;let o=0;for(let k=1;k<=4;k++){const h=.012*k*k**.5;o+=Math.max(0,h-this.at(x+n[0]*h,y+n[1]*h,z+n[2]*h))/2**k}this.l=all;return clamp(1-o*42,.25,1)}
hang(x,y,z,near,soft){
const d=this.dist||(this.dist=[]);for(let i=0;i<d.length;i++)d[i]=9;for(const o of this.l){if(o.cut)continue;const e=lump(o,x,y,z);if(d[o.bone]===undefined||e<d[o.bone])d[o.bone]=e}
let a=0;for(let i=1;i<d.length;i++)if(d[i]!==undefined&&d[i]<d[a])a=i;let b=a,m=9;for(const i of near[a]||[])if(d[i]!==undefined&&d[i]<m){m=d[i];b=i}const s=soft[a]||.04;return [a,b,b===a?0:clamp(.5-(m-d[a])/s*.5,0,.5)];
}
}
const EDGES=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
return {Clay}});
def('show/tiger.js',()=>{
const {Mesh,LAYOUT,hex}=$('mesh.js');
const {clamp,mix,smooth}=$('math.js');
const {Clay}=$('show/clay.js');
const LEG=[6,10,14,18],TAIL=22,TAILS=8,COUNT=TAIL+TAILS,TAILLONG=.118;
const F=(s)=>[[.27,.585,.06*s],[.385,.415,.098*s],[.285,.292,.104*s],[.318,.088,.1*s]],H=s=>[[-.43,.462,.08*s],[-.302,.285,.11*s],[-.512,.158,.1*s],[-.468,.042,.1*s]];
const REST=[[-.42,.5,0],[-.14,.51,0],[.14,.5,0],[.37,.52,0],[.525,.59,0],[.6,.56,0],...F(-1),...F(1),...H(-1),...H(1),...Array.from({length:TAILS},(_,i)=>[-.575-i*TAILLONG,.53,0])];
const SKULL=[.585,.602];
const TOE={front:[.4,.012],hind:[-.402,.012]};
function lumps(){
const l=[],ball=(bone,x,y,z,rx,ry,rz,k=.04,tilt=0)=>l.push({bone,c:[x,y,z],r:[rx,ry,rz],k,tilt}),bar=(bone,a,b,ra,rb,k=.04,flat=1)=>l.push({bone,a,b,ra,rb,k,flat});
ball(2,.17,.445,0,.255,.158,.122,.05,.08);ball(1,-.13,.45,0,.25,.128,.108,.06);ball(0,-.41,.475,0,.165,.137,.115,.06,-.15);
bar(2,[.27,.56,0],[.02,.558,0],.05,.05,.07);bar(1,[0,.558,0],[-.26,.56,0],.05,.052,.07);bar(0,[-.28,.56,0],[-.47,.555,0],.052,.058,.07);
ball(2,.345,.435,0,.115,.125,.105,.06);ball(3,.41,.525,0,.13,.125,.1,.07,.4);bar(3,[.37,.52,0],[.52,.575,0],.112,.1,.05);ball(3,.47,.51,0,.09,.09,.095,.05);
const [hx,hy]=SKULL,on=(b,x,y,z,rx,ry,rz,k,tilt)=>ball(b,hx+x,hy+y,z,rx,ry,rz,k,tilt);
on(4,0,0,0,.1,.087,.094,.04);on(4,.05,.034,0,.055,.04,.062,.03);on(4,.115,-.024,0,.056,.043,.05,.025);bar(4,[hx+.06,hy+.036,0],[hx+.15,hy+.006,0],.036,.0265,.02);
for(const s of [-1,1]){on(4,.03,-.02,.066*s,.058,.052,.04,.03);on(4,-.02,-.05,.068*s,.062,.066,.045,.035);on(4,.152,-.031,.0245*s,.037,.0315,.03,.012);on(4,.089,.0535,.045*s,.022,.0105,.0235,.012,-.25)}
on(4,.1835,-.002,0,.0125,.0125,.0215,.006);on(5,.075,-.066,0,.078,.024,.045,.016,-.03);on(5,.128,-.068,0,.034,.0215,.031,.014);
for(const s of [-1,1])l.push({bone:4,c:[hx+.0935,hy+.0265,.0475*s],r:.018,k:.01,cut:true});
[[-1,6,14],[1,10,18]].forEach(([s,f,h])=>{
const [b0,b1,b2,b3]=F(s),[h0,h1,h2,h3]=H(s);
ball(f,.305,.5,.083*s,.075,.115,.047,.05,-.5);bar(f,[.27,.575,.055*s],[.36,.45,.092*s],.05,.062,.05);bar(f+1,[.375,.415,.1*s],b2,.07,.053,.045);ball(f+1,.33,.385,.105*s,.062,.075,.045,.04,-.6);
bar(f+2,b2,[.312,.12,.1*s],.053,.035,.03);ball(f+2,.284,.245,.108*s,.037,.07,.036,.03,.1);bar(f+2,[.31,.13,.1*s],b3,.035,.036,.02);bar(f+3,b3,[.343,.044,.1*s],.036,.036,.02);ball(f+3,.36,.034,.1*s,.056,.031,.045,.02);
for(const [k,x] of [[-.033,.388],[-.0115,.404],[.0115,.404],[.033,.388]])ball(f+3,x,.024,(.1+k)*s,.026,.0225,.0135,.008);
ball(h,-.392,.395,.088*s,.105,.128,.052,.05,.35);bar(h,h0,h1,.095,.058,.05);ball(h,-.45,.36,.09*s,.06,.1,.045,.05,.3);bar(h+1,h1,[-.475,.182,.103*s],.057,.03,.035);ball(h+1,-.375,.245,.108*s,.05,.045,.036,.03,.6);bar(h+1,[-.47,.185,.102*s],h2,.028,.026,.02);
ball(h+2,-.522,.166,.1*s,.017,.024,.02,.015);bar(h+2,h2,[-.472,.06,.1*s],.026,.029,.018);bar(h+3,h3,[-.44,.038,.1*s],.031,.031,.02);ball(h+3,-.432,.031,.1*s,.052,.028,.042,.02);
for(const [k,x] of [[-.031,-.412],[-.011,-.398],[.011,-.398],[.031,-.412]])ball(h+3,x,.023,(.1+k)*s,.025,.0215,.013,.008);
});
for(let i=0;i<TAILS;i++){const a=REST[TAIL+i],r0=mix(.036,.0255,i/TAILS),r1=mix(.036,.0255,(i+1)/TAILS);bar(TAIL+i,a,[a[0]-TAILLONG,a[1],0],r0,i===TAILS-1?.021:r1,.02)}ball(0,-.545,.53,0,.05,.05,.05,.05);
return l;
}
const NEAR=(()=>{const n=[[1,14,18,TAIL],[0,2],[1,3,6,10],[2,4],[3,5],[4]];for(const f of [6,10])n[f]=[2,f+1],n[f+1]=[f,f+2],n[f+2]=[f+1,f+3],n[f+3]=[f+2];for(const h of [14,18])n[h]=[0,h+1],n[h+1]=[h,h+2],n[h+2]=[h+1,h+3],n[h+3]=[h+2];for(let i=0;i<TAILS;i++)n[TAIL+i]=[i?TAIL+i-1:0,...(i<TAILS-1?[TAIL+i+1]:[])];return n})();
const SOFT=(()=>{const s=[.12,.2,.12,.1,.045,.02];for(const f of [6,10])s.push(.09,.055,.045,.03);for(const f of [14,18])s.push(.1,.055,.035,.028);for(let i=0;i<TAILS;i++)s.push(.06);return s})();
const ORANGE=hex('#ea7d20'),DEEP=hex('#c95a10'),CREAM=hex('#f7ecd8'),DARK=hex('#1a1412'),PINK=hex('#cf7f73');
function coat(x,y,z,n,b){
const az=Math.abs(z);let white=0,deep=0,rim=0,s=1,c=null;
if(b<=2){white=smooth(-.05,-.72,n[1])*smooth(.46,.385,y);deep=smooth(.3,1,n[1])*.55;if(b===2)white=Math.max(white,smooth(.33,.42,x)*smooth(.47,.4,y)*.8)}
else if(b===3){white=Math.max(smooth(-.1,-.7,n[1]),smooth(.53,.47,y)*.9);deep=smooth(.4,1,n[1])*.45;s=.8}
else if(b===4||b===5){
x-=SKULL[0];y-=SKULL[1];const m=smooth(.115,.15,x)*smooth(.0,-.018,y+az*.1);white=Math.max(m,smooth(-.012,-.045,y)*smooth(.03,.062,az)*smooth(.11,.04,x),smooth(-.045,-.062,y));for(const e of [[.1,.052,.04,.021],[.09,.0,.058,.017]])white=Math.max(white,smooth(e[3],e[3]*.4,Math.hypot(x-e[0],y-e[1],az-e[2])));
if(b===5)white=1;deep=smooth(.05,.09,y)*.3;s=1-m;if(x>.176&&y>-.013)c=PINK;
if(Math.hypot(x-.0935,y-.0265,az-.0475)<.0222){c=DARK;s=0}
}else if(b<TAIL){const side=((b-6)>>2)%2?1:-1,inner=smooth(.05,.75,-side*n[2]),low=b===9||b===13||b===17||b===21;white=Math.max(inner*(b<14?.95:.8),low?.45*smooth(.4,-.3,n[1])+.18:0);s=1-inner;if(low)s*=.25;if(b===6||b===10||b===14||b===18)deep=smooth(.2,1,n[1])*.4}
else{white=smooth(-.3,-.9,n[1])*.55;deep=smooth(.4,1,n[1])*.3}
white=clamp(white,0,1);const o=c?c.slice():[0,1,2].map(k=>mix(mix(ORANGE[k],DEEP[k],deep),CREAM[k],white));return [o,clamp(s*(1-white*.72),0,1)];
}
const furry=(x,y,z,b)=>b===4||b===5?mix(.95,.12,smooth(SKULL[0]+.02,SKULL[0]+.12,x)):b>=6&&b<TAIL?mix(.22,.7,smooth(.06,.36,y)):b===3?1:.8;
function* shape(cell){
const clay=new Clay(lumps()),g=clay.skin([[-1.56,-.03,-.21],[.83,.79,.21]],cell);let r=g.next();while(!r.done){yield r.value*.8;r=g.next()}const {pos,nor,tri,own,count}=r.value,m=new Mesh(),[X,Y]=SKULL;m.bones=[];
for(const s of [-1,1]){
m.in(()=>{
const cap=(r,from,c,o)=>m.in(()=>{m.use(c,{b:4,...o});m.ball(0,0,0,r,r,r,{sides:22,rows:9,from,to:1})},0,0,0,0,0,-Math.PI/2);cap(.0165,.3,'#efe3c4',{r:.08});cap(.01665,.655,'#5b3a0c',{r:.06});cap(.0168,.675,'#e3a62c',{r:.05,g:.3});cap(.01695,.8,'#0a0706',{r:.04});m.use('#ffffff',{r:.2,b:4,g:2.4});m.ball(.0157,.0062,.0035,.0019,.0019,.0019,{sides:6,rows:4});
for(const [r,from,to,c] of [[.0184,.635,1,'#d9731c'],[.0187,.59,.65,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,-.16*s,0,-.08)}for(const [r,from,to,c] of [[.0182,0,.3,'#f1dfc2'],[.0186,.29,.345,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,0,0,-.05)}
},X+.0825,Y+.0265,.0445*s,0,-.33*s,0);
m.in(()=>{m.use('#1d1614',{r:.9,b:4});m.ball(0,0,0,.011,.036,.031,{sides:20,rows:12});m.use('#efe4d2',{r:.9,b:4});m.ball(-.0052,.003,0,.0072,.0125,.0115,{sides:14,rows:8});m.use('#e7bca6',{r:.9,b:4});m.ball(.0052,-.001,0,.0082,.0285,.0238,{sides:18,rows:10})},X-.034,Y+.092,.066*s,-.3*s,-.5*s,.12);
m.use('#f4ead2',{r:.3,b:4});m.rod([X+.158,Y-.05,.021*s],[X+.16,Y-.078,.0205*s],.0052,.0008,{sides:7});m.use('#f4ead2',{r:.3,b:5});m.rod([X+.148,Y-.056,.0165*s],[X+.149,Y-.036,.016*s],.0042,.0008,{sides:6});
for(let i=0;i<4;i++){m.use('#f6f1e4',{r:.5,b:4});const y=Y-.02-i*.0085,o=(i-1.5)*.02;m.tube([[X+.158-i*.004,y,.045*s],[X+.146-i*.006,y+o*.5+.002,.09*s],[X+.118-i*.008,y+o*1.5-.004,.135*s]],[.0008,.00065,.0002],{sides:4,caps:false})}
}
for(const [bone,x0,z0] of [[9,.4,-1],[13,.4,1],[17,-.402,-1],[21,-.402,1]])for(const k of [-.033,-.0115,.0115,.033]){m.use('#e9dcc2',{r:.3,b:bone});const x=x0+(Math.abs(k)>.02?-.014:.002)+.02,z=(.1+k)*z0;m.rod([x,.026,z],[x+.013,.0125,z],.004,.0006,{sides:5})}
const e=m.pack(),E=m.count,N=count+E,buf=new ArrayBuffer(N*40),f=new Float32Array(buf),b8=new Int8Array(buf),u=new Uint8Array(buf);yield .82;
for(let i=0;i<count;i++){
const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],[a,b,w]=clay.hang(x,y,z,NEAR,SOFT),[c,s]=coat(x,y,z,n,a),o=clay.open(x,y,z,n,own[i]),k=i*10,q=i*40;
f[k]=x;f[k+1]=y;f[k+2]=z;for(let j=0;j<3;j++){b8[q+12+j]=Math.round(clamp(n[j],-1,1)*127);u[q+16+j]=clamp(c[j]*mix(.62,1,o),0,255)}b8[q+15]=a;u[q+19]=0;u[q+20]=c[0]===PINK[0]?90:205;u[q+21]=0;u[q+22]=0;u[q+23]=0;f[k+6]=s;f[k+7]=c[0]===PINK[0]||c[0]===DARK[0]?0:furry(x,y,z,a);u[q+32]=u[q+33]=u[q+34]=128;u[q+35]=255;u[q+36]=a;u[q+37]=b;u[q+38]=Math.round(w*255);u[q+39]=0;if(i%1000===999)yield .82+.18*i/count;
}
const d=e.data;for(let i=0;i<E;i++){const q=(count+i)*40;u.set(d.subarray(i*36,i*36+36),q);const k=(count+i)*10;f[k+6]=0;f[k+7]=0;const bone=b8[q+15];u[q+36]=bone;u[q+37]=bone;u[q+38]=0;u[q+39]=0}
const index=N<65536?new Uint16Array(tri.length+m.tri.length):new Uint32Array(tri.length+m.tri.length);index.set(tri);for(let i=0;i<m.tri.length;i++)index[tri.length+i]=m.tri[i]+count;
return {layout:[...LAYOUT,[6,4,'ubyte']],data:new Uint8Array(buf),index,coat:tri.length};
}
const COAT=`#define SOFT ${COUNT}
#define COAT
`;
return {COAT,COUNT,LEG,REST,SKULL,TAIL,TAILLONG,TAILS,TOE,shape}});
def('show/pose.js',()=>{
const {Q,add,sub,mul,dot,cross,unit,size,clamp,blend,ease,part}=$('math.js');
const back=q=>[-q[0],-q[1],-q[2],q[3]];
function axes(d,s){
const x=unit(d),z=unit(cross(x,s)),y=cross(z,x),t=x[0]+y[1]+z[2];let k;
if(t>0){k=Math.sqrt(t+1)*2;return [(y[2]-z[1])/k,(z[0]-x[2])/k,(x[1]-y[0])/k,.25*k]}
if(x[0]>y[1]&&x[0]>z[2]){k=Math.sqrt(1+x[0]-y[1]-z[2])*2;return [.25*k,(y[0]+x[1])/k,(z[0]+x[2])/k,(y[2]-z[1])/k]}
if(y[1]>z[2]){k=Math.sqrt(1+y[1]-x[0]-z[2])*2;return [(y[0]+x[1])/k,.25*k,(z[1]+y[2])/k,(z[0]-x[2])/k]}
k=Math.sqrt(1+z[2]-x[0]-y[1])*2;return [(z[0]+x[2])/k,(z[1]+y[2])/k,.25*k,(x[1]-y[0])/k];
}
const aim=(d0,s0,d1,s1)=>Q.mul(axes(d1,s1),back(axes(d0,s0)));
const yaw=a=>Q.axis(0,1,0,a),pitch=a=>Q.axis(0,0,1,a),roll=a=>Q.axis(1,0,0,a),turns=(...l)=>l.reduce((a,b)=>Q.mul(a,b));
function bend(a,c,l1,l2,pole){
const d=sub(c,a),l=size(d),u=l>1e-6?mul(d,1/l):[0,-1,0],L=clamp(l,Math.abs(l1-l2)+.002,(l1+l2)*.9985),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=unit(sub(pole,mul(u,dot(pole,u))));
return [add(a,add(mul(u,x),mul(p,h))),add(a,mul(u,L)),l/L];
}
function flow(keys,t){
const n=keys.length,first=keys[0],last=keys[n-1];if(t<=first[0])return first.slice(1);if(t>=last[0])return last.slice(1);let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],z=keys[i-2],c=keys[i+1],d=b[0]-a[0],s=(t-a[0])/d,s2=s*s,s3=s2*s,o=[],len=Math.max(a.length,b.length),v=(r,k)=>r[k]||0;
for(let k=1;k<len;k++){const A=v(a,k),B=v(b,k),m=(B-A)/d,m0=z?slope((A-v(z,k))/(a[0]-z[0]),m,a[0]-z[0],d):m,m1=c?slope(m,(v(c,k)-B)/(c[0]-b[0]),d,c[0]-b[0]):m;o.push((2*s3-3*s2+1)*A+(s3-2*s2+s)*d*m0+(3*s2-2*s3)*B+(s3-s2)*d*m1)}
return o;
}
const slope=(a,b,da,db)=>a*b<=0?0:3*(da+db)/((2*db+da)/a+(db+2*da)/b);
class Bones{
constructor(rest){this.rest=rest;this.m=new Float32Array(rest.length*16);this.p=rest.map(r=>r.slice());this.q=rest.map(()=>[0,0,0,1])}
put(i,q,p,k=1,d=null,s=1){
const r=this.rest[i],o=this.m,n=i*16,[a,b,c,w]=q;this.p[i]=p;this.q[i]=q;const xx=1-2*(b*b+c*c),xy=2*(a*b+c*w),xz=2*(a*c-b*w),yx=2*(a*b-c*w),yy=1-2*(a*a+c*c),yz=2*(b*c+a*w),zx=2*(a*c+b*w),zy=2*(b*c-a*w),zz=1-2*(a*a+b*b);
const M=[xx*s,xy*s,xz*s,yx*s,yy*s,yz*s,zx*s,zy*s,zz*s];if(d&&k!==1){const e=k-1;for(let col=0;col<3;col++)for(let row=0;row<3;row++){const v=(M[row]*d[0]+M[3+row]*d[1]+M[6+row]*d[2])*e*d[col];this.t[col*3+row]=M[col*3+row]+v}for(let j=0;j<9;j++)M[j]=this.t[j]}
o[n]=M[0];o[n+1]=M[1];o[n+2]=M[2];o[n+3]=0;o[n+4]=M[3];o[n+5]=M[4];o[n+6]=M[5];o[n+7]=0;o[n+8]=M[6];o[n+9]=M[7];o[n+10]=M[8];o[n+11]=0;
o[n+12]=p[0]-(M[0]*r[0]+M[3]*r[1]+M[6]*r[2]);o[n+13]=p[1]-(M[1]*r[0]+M[4]*r[1]+M[7]*r[2]);o[n+14]=p[2]-(M[2]*r[0]+M[5]*r[1]+M[8]*r[2]);o[n+15]=1;return p;
}
on(i,v){return add(this.p[i],Q.spin(this.q[i],sub(v,this.rest[i])))}
}
Bones.prototype.t=new Array(9);
function foot(steps,t,body,high=.12){
const place=s=>s.p||body(s.rel),from=s=>s.from??s.at,to=s=>s.to??s.at,n=steps.length;
if(t<=from(steps[0]))return {p:place(steps[0]),down:-1,air:1,k:-1};
for(let i=0;i<n;i++){
const s=steps[i];if(t<=to(s)&&t>=from(s)&&s.p)return {p:s.p,down:part(from(s),to(s),t),air:0,k:i};const e=steps[i+1];if(!e)return {p:place(s),down:-1,air:1,k:i};
if(t<from(e)){const u=part(to(s),from(e),t),w=ease.both(u),p=blend(place(s),place(e),w),h=(e.high??high)*Math.sin(Math.PI*Math.min(1,u*1.05));p[1]+=h;return {p,down:-1,air:u,k:i,last:!!s.p,next:!!e.p}}
}
return {p:place(steps[n-1]),down:-1,air:1,k:n-1};
}
return {Bones,aim,axes,back,bend,flow,foot,pitch,roll,turns,yaw}});
def('show/tiger-moves.js',()=>{
const {Q,add,sub,mul,unit,size,clamp,mix,smooth}=$('math.js');
const {REST,LEG,TAIL,TAILS,TAILLONG,TOE}=$('show/tiger.js');
const {Bones,aim,bend,flow,foot,yaw,pitch,roll,turns}=$('show/pose.js');
const SIZE=1.12;                                                 // the resting animal is 1 unit = 1 m; on the table it is a little bigger
const Z=[0,0,1],BACK=[-1,.12,0],FRONT=[1,.1,0],J=REST,WAIST=[.02,.51,0],LOIN=[-.28,.51,0];
const makeBones=()=>new Bones(REST);
const falls=plan=>plan.feet.flatMap((s,i)=>s.filter(k=>k.p).map(k=>({t:k.from,to:k.to,i,x:k.p[0],y:k.p[1],z:k.p[2]}))).sort((a,b)=>a.t-b.t);
function posture(b,plan,t){
const k=1/SIZE,[X,Y,z0,pi,ar,ya=0,ro=0,sb=0]=flow(plan.body,t),q0=turns(yaw(ya),pitch(pi),roll(ro)),M=[X*k,Y*k,z0*k],flat=yaw(ya);
b.put(1,q0,M);const qc=turns(q0,pitch(-ar*.62),yaw(sb*.5)),qh=turns(q0,pitch(ar),yaw(-sb*.5));
b.put(2,qc,add(b.on(1,WAIST),Q.spin(qc,sub(J[2],WAIST))));b.put(0,qh,add(b.on(1,LOIN),Q.spin(qh,sub(J[0],LOIN))));
const [hp=0,hy=0,hr=0,jaw=0]=plan.head?flow(plan.head,t):[];const qhead=turns(yaw(ya+hy),pitch(hp),roll(hr)),qn=turns(Q.blend(qc,qhead,.55),pitch(.05-pi*.2));b.put(3,qn,b.on(2,J[3]));b.put(4,qhead,b.on(3,J[4]));b.put(5,turns(qhead,pitch(-jaw)),b.on(4,J[5]));
const body=r=>add([X,Y,z0],Q.spin(flat,r)),S=b.steps||(b.steps=[]);
for(let i=0;i<4;i++){
const front=i<2,side=i%2?1:-1,n=LEG[i],f=foot(plan.feet[i],t,body,(plan.high||.15)*(front?1:.85)),P=mul(f.p,k),[r0,r1,r2,r3]=[J[n],J[n+1],J[n+2],J[n+3]];S[i]=f;let tilt=0,mu=0;
if(f.down>=0){tilt=-.95*smooth(.62,1,f.down);mu=mix(-.12,-.85,smooth(.45,1,f.down))+(f.down<.2?.25*(1-f.down/.2):0)}
else{const u=f.air;tilt=mix(mix(-.95,-1.25,smooth(0,.3,u)),mix(.3,0,smooth(.86,1,u)),smooth(.35,.8,u));mu=mix(mix(-.85,.55,smooth(0,.45,u)),.13,smooth(.6,1,u));if(!f.next&&f.last){tilt=-1.1;mu=-.7}else if(!f.next&&!f.last){tilt=front?-.25:-1;mu=-.6}}
const here=plan.feet[i][Math.max(0,f.k)],then=f.down<0&&plan.feet[i][f.k+1];if(f.down>=0){if(here.tilt!==undefined){tilt=here.tilt;mu=-.12}}else if(then&&then.tilt!==undefined){const u=f.air;tilt=mix(here.tilt??tilt,then.tilt,here.tilt===undefined?smooth(.5,1,u):u);if(here.tilt!==undefined)mu=-.12}
const qp=turns(flat,pitch(tilt)),toe=[front?TOE.front[0]:TOE.hind[0],TOE.front[1],r3[2]];
if(front){
const load=f.down>=0?Math.sin(Math.PI*clamp(f.down*1.15,0,1)):0,inv=[-qc[0],-qc[1],-qc[2],qc[3]],rel=Q.spin(inv,sub(P,b.on(2,r1))),a=clamp(rel[0]*1.25+.05,-.55,.62),B=add(b.on(2,r0),Q.spin(qc,[a*.03,load*.034-Math.max(0,-rel[1]-.42)*.12,0])),qb=turns(qc,pitch(a));b.put(n,qb,B);
const s=b.on(n,r1),W=add(P,Q.spin(qp,sub(r3,toe))),l1=size(sub(r2,r1)),l2=size(sub(r3,r2)),[E,end,long]=bend(s,W,l1,l2,Q.spin(qc,BACK)),st=clamp(long,1,1.1),lat=Q.spin(qc,Z);
const e2=st>1?add(s,mul(sub(E,s),st)):E,w2=st>1?add(s,mul(sub(end,s),st)):end,d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));b.put(n+1,aim(d1,Z,sub(e2,s),lat),s,st,d1);b.put(n+2,aim(d2,Z,sub(w2,e2),lat),e2,st,d2);b.put(n+3,qp,w2);
}else{
const h=b.on(0,r0),TJ=add(P,Q.spin(qp,sub(r3,toe))),K=add(TJ,Q.spin(turns(flat,pitch(mu)),sub(r2,r3))),l1=size(sub(r1,r0)),l2=size(sub(r2,r1)),[N,end,long]=bend(h,K,l1,l2,Q.spin(qh,FRONT)),st=clamp(long,1,1.1),lat=Q.spin(qh,Z),d0=unit(sub(r1,r0)),d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));
const n2=st>1?add(h,mul(sub(N,h),st)):N,k2=st>1?add(h,mul(sub(end,h),st)):end,gone=sub(k2,K),tj=add(TJ,mul(gone,.35));b.put(n,aim(d0,Z,sub(n2,h),lat),h,st,d0);b.put(n+1,aim(d1,Z,sub(k2,n2),lat),n2,st,d1);b.put(n+2,aim(d2,Z,sub(tj,k2),lat),k2,size(sub(tj,k2))/size(sub(r3,r2)),d2);b.put(n+3,qp,tj);
}
}
const R=b.on(0,J[TAIL]),out=Q.spin(qh,[-1,-.05,0]);let m,e;
if(plan.tail){const at=(p,w)=>w?mul(p,k):add(R,mul(Q.spin(flat,p),k)),l=flow(plan.tail.map(q=>[q.t,...at(q.m,q.w),...at(q.e,q.w)]),t);m=l.slice(0,3);e=l.slice(3)}
else{const w=Math.sin(t*9);m=add(R,Q.spin(flat,[-.45,.06+.05*w,.05*Math.sin(t*5)]));e=add(R,Q.spin(flat,[-.9,-.02+.12*Math.sin(t*9-1.1),.12*Math.sin(t*5-1)]))}
const c=[R,add(R,mul(out,.2)),m,e],line=u=>{const v=1-u;return [0,1,2].map(a=>v*v*v*c[0][a]+3*v*v*u*c[1][a]+3*v*u*u*c[2][a]+u*u*u*c[3][a])};let p=R,u=0;
for(let i=0;i<TAILS;i++){let g=u,q=p,l=0;while(g<1&&l<TAILLONG){g=Math.min(1,g+.02);q=line(g);l=size(sub(q,p))}let d=sub(q,p);if(size(d)<TAILLONG*.5)d=sub(e,m);d=unit(d);b.put(TAIL+i,aim([-1,0,0],[0,1,0],d,Math.abs(d[1])>.97?[1,0,0]:[0,1,0]),p);p=add(p,mul(d,TAILLONG));u=g}
b.tip=mul(p,SIZE);b.nose=mul(b.on(4,[.78,.6,0]),SIZE);b.eyes=mul(b.on(4,[.68,.63,0]),SIZE);b.spot=[X,Y,z0];return b;
}
function gallop(from,to,x0,v,{y=.045,z=0,lane=.11,yaw:ya=0}={}){
const T=.46,body=[],feet=[[],[],[],[]],n=Math.ceil((to-from)/T)+2,at=t=>x0+v*(t-from);
for(let c=-1;c<n;c++){const s=from+c*T;for(const [u,h,p,a] of [[0,.0,.13,-.14],[.17,-.03,-.03,.12],[.36,.02,-.15,.42],[.55,-.035,.0,.3],[.78,.02,.16,-.2]]){const t=s+u*T;body.push([t,at(t),.57+y+h,z,p,a,ya,.03*Math.sin(u*TAU2),0])}
const step=(i,u,d,dx)=>{const t=s+u*T;feet[i].push({from:t,to:t+d*T,p:[at(t)+dx,y,z+(i%2?lane:-lane)]})};step(1,.0,.27,.84);step(0,.1,.27,.86);step(2,.42,.3,.03);step(3,.5,.3,.05)}
for(const f of feet)f.sort((a,b)=>a.from-b.from);return {body,feet,high:.17,head:[[from,-.05,0,0,.12],[to,-.05,0,0,.12]]};
}
const TAU2=Math.PI*2;
function place(o,dir=1,x=0,y=0,z=0){const s=SIZE*dir;o.fill(0);o[0]=s;o[5]=SIZE;o[10]=s;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
return {SIZE,falls,gallop,makeBones,place,posture}});
def('chaos/cat.js',()=>{
const {Shape}=$('gl.js');
const {shape,COAT}=$('show/tiger.js');
const {makeBones,posture,place,gallop}=$('show/tiger-moves.js');
const CELL={potato:.026,low:.0235,mid:.019,high:.0165,ultra:.0145},FUR={potato:0,low:0,mid:4,high:7,ultra:9};
class Cat{
constructor(v){this.v=v;this.work=shape(CELL[v.level]||.019);this.ready=false;this.bones=makeBones();this.m=new Float32Array(16);this.plans=new Map()}
grow(ms){if(this.ready||!this.work)return;const end=performance.now()+ms;let r;do r=this.work.next();while(!r.done&&performance.now()<end);if(r.done){this.work=null;this.coat=r.value.coat;this.shape=new Shape(this.v.gpu,r.value);this.ready=true}}
finish(){this.grow(1e6)}
draw(v,t,{from=0,x0=-5,v:speed=3.9,dir=1,y=0,z=0}){
const key=from+'/'+x0+'/'+speed;let p=this.plans.get(key);if(!p){p=gallop(from,from+6,x0,speed);this.plans.set(key,p)}posture(this.bones,p,t);place(this.m,dir,0,y,z);
const k=v.kit(COAT);k.with({uOwn:1,uModel:this.m,uSkin:this.bones.m,uFelt:v.felt,uFur:0});this.shape.draw();const n=FUR[v.level]??4;for(let i=1;i<=n;i++){k.with({uFur:i/n});this.shape.draw(this.coat)}v.kit();
}
free(){if(this.shape)this.v.gpu.drop(this.shape);this.shape=null;this.ready=false;this.work=null}
}
return {Cat}});
def('chaos/mayhem.js',()=>{
const {clamp,mix,deg,smooth}=$('math.js');
const {POCKETS,respot}=$('table.js');
const {Match,facts}=$('rules.js');
const {Normal}=$('normal.js');
const {payNormal}=$('save.js');
const {PAY}=$('data.js');
const {DO}=$('crowd.js');
const {ChaosEventManager}=$('chaos/manager.js');
const {STAGES,MEMES,COMBOS,GOOD,BAD,ERRORS,event}=$('chaos/config.js');
const {Ground,yawQ}=$('chaos/ground.js');
const {FL}=$('chaos/stuff.js');
const {street}=$('chaos/street.js');
const {people}=$('chaos/people.js');
const {things}=$('chaos/things.js');
const {stars}=$('chaos/stars.js');
const {local}=$('chaos/local.js');
const {dropMouth,parkour}=$('chaos/mouth.js');
const {Cat}=$('chaos/cat.js');
const MAKERS={...street,...people,...things,...stars,...local};
const BADGE={car:'traffic',crowd:'people',hallway:'people',squeeze:'people',pit:'people',tiger:'tiger',skeletons:'skeletons',noclip:'noclip',kanye:'poolout',kanye0:'poolout',gamerkanye:'poolout',dqbrainrot:'dq',zerog:'zerog',brainrot:'brainrot',glitch:'reality',merge:'reality',concorde:'concorde',mouth:'mouth',mouths:'mouth',silence:'silence',wallmouth:'mouth',monitormouth:'mouth'};
class Mayhem extends Normal{
constructor(app,o={}){
super(app,o,'china');const self=this,m=this.match;this.g=new Ground(this);
this.chaos=new ChaosEventManager({level:()=>this.chaosSet.level,quality:()=>app.view.level,get room(){return app.room.id},people:()=>this.chaosSet.npcs&&this.chaosSet.crowd>0,horror:()=>!!this.chaosSet.horror,on:()=>this.chaosSet.events,
make:(def,run)=>{const f=MAKERS[def.id];return f?f(self.g,run):null},started:r=>self.started(r),ended:r=>self.ended(r),broke:(def,e)=>console.error('pool24z: event '+def.id,e)},{seed:(m.seed^0x5eed)>>>0});
this.chaos.guests();this.chaos.plan=this.chaos.plan.filter(p=>p.turn>m.shots);this.holding=null;this.force=null;this.armedAt=-1;this.heldAt=o.resume&&!o.resume.match.next?m.shots:-1;this.watched=0;this.slowT=0;this.zoomT=0;this.zoomIn=0;this.memeT=6;this.errT=14;this.gagT=9;this.fans=[];this.tvT=0;this.lampUp=0;this.skin=null;this.focusing=false;this.wantShot=null;this.cat=new Cat(app.view);this.stageOld=1;this.progress(true);
}
get chaosSet(){return this.app.more.chaos}
get cinema(){return this.chaosSet.cinema&&this.app.cam.motion}
payFor(o){return payNormal(o,PAY.china)}
rack(){super.rack();this.armedAt=this.heldAt=-1}
changed(){if(!this.gone){this.store();this.progress()}}
found(id){this.app.achieve&&this.app.achieve(id)}
turn(){
const m=this.match;if(this.gone)return;this.watched=0;if(!this.chaos){super.turn();return}
if(!m.offer&&!m.breaking&&m.shots!==this.heldAt){
this.heldAt=m.shots;for(const id of this.chaos.due(m.rack?99:m.shots))this.chaos.start(id);
const e=this.wantHold?event(this.wantHold):this.chaos.hold(),how=this.wantHold?{remote:true}:{};this.wantHold=null;if(e&&this.hold(e,how))return;
}
super.turn();
}
hold(e,how={}){const r=this.chaos.start(e,how);if(!r)return false;this.holding=r;this.mine=false;this.play.phase='off';this.brain=null;this.say(`${e.name}. Space skips it.`,'',3);return true}
skip(){const r=this.holding;if(r)this.chaos.end(r,'skipped')}
tick(dt){if(!this.mine&&this.brain&&this.cinema&&this.g.focus&&!this.set.fast&&this.watched<3.2){this.watched+=dt;return}super.tick(dt)}   // the computer also wants to see this
beforeShot(){
const m=this.match,c=this.chaos;this.armedAt=m.shots;this.slowAt=c.level>0&&c.stage>1&&this.app.cam.motion&&this.chaosSet.events&&Math.random()<.16*c.level?.25+Math.random()*.5:0;if(this.play.sim.fx)return;
const e=this.wantShot?event(this.wantShot):m.breaking?null:c.shot(),how=this.wantShot?{remote:true}:{};this.wantShot=null;if(e&&c.start(e,how))this.say(`${e.name}! The 8 is safe during this shot.`,'',3.5);
}
arm(f){this.force=f;this.play.sim.fx=f;return f}
disarm(f){if(this.force!==f)return;if(this.play.phase==='roll'||this.play.phase==='stroke')return;this.calmDown()}
calmDown(){this.force=null;this.play.sim.fx=null}
settled(log,shot,film){
const m=this.match,y=this.play,c=this.chaos,g=this.g,forced=!!this.force,who=m.turn;this.calmDown();let back=false;
if(forced&&log.some(e=>e.type==='pot'&&e.a===8)&&!m.breaking){const t=new Match(JSON.parse(JSON.stringify(m.save()))).judge(log,shot.pocket);if(t.win>=0&&t.win!==who){log=log.filter(e=>!(e.a===8&&e.type==='pot'));y.put(8,...respot(y.sim,8));back=true}}
const f=facts(log);super.settled(log,shot,film);if(who===0&&m.winner===0&&f.pots.some(p=>p.ball===8))this.found('final8');this.progress();if(back)this.say('The 8 does not count in an event like this. It goes back.','',4);
if(c.level<=0||!this.chaosSet.events)return;const own=f.pots.filter(p=>p.ball!==8).length,good=m.turn===who&&own>0;
for(const p of f.pots){const h=POCKETS[p.pocket];if(h)g.party(h.x,.1,h.z,26+24*c.level)}if(own>1)g.shout(COMBOS[Math.min(own,COMBOS.length-1)],{tone:'combo',time:1.8});
for(const r of c.active)if(r.it.react)r.it.react(good?'hit':'miss');if(Math.random()<.22*c.level&&own<2)g.shout(g.pick(good?GOOD:f.scratch||!f.first?BAD:['']),{time:2});
}
progress(quietly=false){
const m=this.match,c=this.chaos;if(!c)return;const s=c.progress({down:m.down.length,shots:m.shots,eight:m.onEight(0)||m.onEight(1)});
if(!quietly&&s>this.stageOld&&c.level>0&&this.chaosSet.events){this.g.shout(STAGES[s].toUpperCase(),{small:`Stage ${s}`,tone:'stage',time:2.8});this.g.sfx(s>4?'drop':'horns',{k:.6});if(s===5&&!this.final){this.final=true;this.later(1.6,()=>{if(!this.done)this.chaos.start('brainrot',{forced:true})})}}
this.stageOld=s;
}
finish(r){
const won=r.win===0,c=this.chaos,g=this.g;if(this.holding)this.skip();this.ending=true;super.finish(r);if(c.level>0&&this.chaosSet.events){for(const h of POCKETS)g.party(h.x,.1,h.z,won?80:20);g.sfx(won?'fanfare':'aww');if(won&&c.level>=2)this.found('maxchaos')}
}
booked(pay){if(pay.paid){this.app.save.data.stats.china++;this.app.track('chinaMatch',1)}}
nextRack(){this.chaos.clear('next');this.g.clear();this.final=this.ending=false;this.stageOld=1;super.nextRack();this.progress(true)}
started(r){
const d=r.def,how=r.how,m=this.app.more,own=!how.remote&&how.counts!==false;if(!how.quiet&&d.say.length)this.g.shout(this.g.pick(d.say),{small:d.n?`Chaos event ${d.n}`:''});
if(own){m.seen[d.id]=(m.seen[d.id]||0)+1;this.app.count&&this.app.count('events');if(BADGE[d.id])this.found(BADGE[d.id])}
}
ended(r){
if(this.holding===r){this.holding=null;if(!this.gone&&!this.done)this.later(.12,()=>{this.progress();super.turn()})}
}
remote(id){
const e=event(id),y=this.play;if(!e)return false;if(id==='dqbrainrot'){this.dqb=false;for(const k of ['kanye','dq','mouth'])if(!this.chaos.has(k))this.remote(k);return true}   // the three guests, and the rest follows
if(e.kind==='shot'){this.wantShot=id;this.say(`${e.name} comes with the next shot.`,'good',3);return true}
if(e.kind==='hold'){if(this.holding)return false;if(this.mine&&(y.phase==='aim'||y.phase==='place')){if(y.phase==='place')y.put(0,...y.spot);this.heldAt=this.match.shots;return this.hold(e,{remote:true})}this.wantHold=id;this.heldAt=-1;this.say(`${e.name} comes before the next shot.`,'good',3);return true}
const why=this.chaos.refuse(e,{forced:true});if(why.startsWith('tag')||why.startsWith('not'))this.chaos.stop(why.split(' ').pop());return !!this.chaos.start(e,{remote:true});
}
update(dt){
if(this.reel){this.g.over.box.hidden=true;super.update(dt);return}this.g.over.box.hidden=false;const g=this.g,c=this.chaos,y=this.play;if(!this.cat.ready&&this.began>2&&!(y.phase==='roll'))this.cat.grow(3);
g.reset();if(y.phase==='stroke'&&this.armedAt!==this.match.shots)this.beforeShot();c.step(dt,{quietly:!!this.holding||!!this.done||this.ending||this.match.breaking&&this.began<4});g.step(dt);
if(!this.dqb&&c.has('kanye')&&c.has('dq')&&c.has('mouth')){this.dqb=true;c.start('dqbrainrot',c.active.some(a=>a.how.remote)?{remote:true}:{})}this.season(dt);
let slow=g.slow;if(y.phase==='roll'&&this.slowAt&&y.t>this.slowAt){this.slowAt=0;this.slowT=1.3}if(this.slowT>0){this.slowT-=dt;slow*=.34}super.update(dt*slow);
}
season(dt){
const g=this.g,c=this.chaos,s=this.chaosSet,l=s.events?c.level:0;this.zoomT=Math.max(0,this.zoomT-dt);if(l<=0||this.done||this.match.breaking)return;const wild=l*(.45+.22*c.stage);
if((this.memeT-=dt*wild)<0){this.memeT=g.rnd(7,15);if(s.memes)g.over.meme(g.pick(MEMES),{aiming:g.aiming});if(g.chance(.45))g.sfx(g.pick(['boing','pops','squeak','ding','gulp','whistle','airhorn']),{k:.3})}
if(c.stage>2&&(this.errT-=dt*l)<0){this.errT=g.rnd(18,38);if(s.memes){g.over.error(g.pick(ERRORS));g.sfx('error',{k:.4})}}
if(c.stage>1&&(this.gagT-=dt*l)<0){this.gagT=g.rnd(10,22);const b=g.box,x=g.rnd(b.x0,b.x1)*.7,z=b.z0*.75;[()=>{g.party(x,.9,z,60);g.sfx('pops')},()=>g.fly('bill',16,[x,1.4,z],{up:1.5,out:1.5,g:3,drag:2.2,flutter:.6,bounce:0,flat:true,size:1.2,r:.01,life:5}),()=>{g.poof(x,.2,z,.8)},()=>{if(!g.aiming&&!g.calm)this.zoomT=.55;g.sfx('whoosh',{k:.4})},()=>g.fly('beach',1,[x,1.5,z],{up:1,out:2.4,size:.24,r:.24,life:7,g:5,bounce:.8})][Math.floor(Math.random()*5)]()}
const want=s.npcs&&s.animations>0?Math.min(26,g.people(2+4*c.stage,0)):0;if(this.fans.length<want&&Math.random()<dt*3){const [x,z]=g.spot();this.fans.push({x,z,p:Math.random(),k:0,a:g.pick([DO.dance,DO.dance,DO.cheer,DO.stand,DO.argue])})}
}
get watching(){const y=this.play;return !!this.g.focus&&this.cinema&&!this.done&&(!!this.holding||!this.mine&&(y.phase==='off'||y.phase==='place'))}
goal(){
const c=this.app.cam;if(!this.watching||!c.now){this.focusing=false;const o=super.goal();if(this.zoomT>0&&this.camera!=='top')o.dist*=.8;return o}
if(!this.focusing){this.focusing=true;this.focusYaw=c.now.yaw;if(c.now.pitch>1)this.focusYaw=.3}const f=this.g.focus,t=this.app.view.time;return {t:f.at,yaw:this.focusYaw+Math.sin(t*.35)*.1,pitch:f.pitch,dist:f.dist*(c.h>c.w?1.3:1),fov:deg(42)};
}
speed(){return this.watching?2.4:super.speed()}
dressScene(o,sim){
const g=this.g,l=g.lift,at=o.at,more=o.more,solid=o.solid,glass=o.glass,v=this.app.view,runs=this.chaos.active;for(const r of runs)if(r.it.tick)r.it.tick(r.t);
const up=g.sway||this.watching?1.9:0;this.lampUp=mix(this.lampUp,up,.16);if(this.lampUp>.01||v.lampSwing[2])v.lampSwing[2]=this.lampUp>.01?this.lampUp:0;v.dim=mix(v.dim||1,g.dim,.14);if(g.skin!==this.skin){this.skin=g.skin;v.setBalls(g.skin||this.gear.balls)}
return {...o,at:(i,p)=>{at(i,p);p[0]+=l[i*3];p[1]+=l[i*3+1];p[2]+=l[i*3+2];return p},sway:g.sway,twins:g.twins,rooms:g.rooms,more:(d,n)=>{if(more)n=more(d,n);for(const r of runs)if(r.it.more)n=r.it.more(d,n);return Math.min(40,g.copies(d,n))},solid:w=>{solid&&solid(w);this.paintAll(w)},glass:w=>{glass&&glass(w);for(const r of runs)if(r.it.glass)r.it.glass(w,r.t)}};
}
paintAll(v){
const g=this.g,st=g.stuff,c=this.chaos;st.begin();for(const r of c.active.slice())if(r.it.draw)try{r.it.draw(v,r.t)}catch(e){console.error('pool24z: event '+r.def.id,e);c.end(r,'broke')}
const crowded=c.active.some(r=>r.def.tags.includes('crowd')||r.def.tags.includes('floor'))||!this.chaosSet.npcs||!this.chaosSet.events;for(const f of this.fans){f.k=clamp(f.k+(crowded?-.05:.03),0,1);if(f.k>0)st.person(f.x,FL,f.z,Math.atan2(-f.x,-f.z),f.a,f.p,{s:f.k*(.9+f.p*.2)})}
g.swarm.draw(st);if(c.stage>1&&this.chaosSet.animations>0&&c.level>0&&this.chaosSet.events)this.screens(v);st.flush();v.flats.stamp=(v.flats.stamp||0)+1;const o=g.over;o.sweep();o.tone(g.mood,g.moodK);o.lines(g.vhs&&!g.calm);
}
screens(v){
const g=this.g,b=g.box,st=g.stuff;this.tvT=Math.min(1,this.tvT+.02);const k=smooth(0,1,this.tvT),y=mix(3.4,Math.min(1.5,b.top-.5),k),z=Math.max(b.z0+.3,-3.2),X=Math.min(2.1,b.x1-.7);this.frameN=(this.frameN||0)+1;
for(const [i,x] of [[0,-X],[1,X]]){const q=yawQ(Math.atan2(-x,2.6)*.6);st.one('tv',x,y,z,q);const live=(this.frameN+i*3)%6===0||!st.boards.has('tv'+i);st.board('tv'+i,(c,w,h)=>parkour(c,w,h,v.time+i*40,i),x+Math.sin(Math.atan2(-x,2.6)*.6)*.006,y,z+.006,q,1.04,.58,{px:224,glow:1.25*this.chaosSet.animations,live})}
}
cards(){const c=super.cards(),s=this.chaos;if(s&&this.chaosSet.events&&s.level>0){c.mid={...c.mid,cls:'chaos',dots:[1,2,3,4,5].map(i=>i<=s.stage?'on':''),title:`Stage ${s.stage} of 5: ${STAGES[s.stage]}`};if(this.holding)c.mid.text=this.holding.def.name}return c}
hints(){return this.holding?[[['shoot'],'skip'],[['pause'],'pause']]:super.hints()}
hud(){const o=super.hud();o.chaos=this.chaosSet.events?Math.round(this.chaos.level*100):0;return o}
foot(){return this.holding?[['Skip',()=>this.skip(),'main','next']]:super.foot()}
ownKey(e,k){if(this.holding&&(k===' '||k==='Enter')){if(!e.repeat)this.skip();return true}return false}
down(p){if(this.holding&&!this.paused){this.skip();return}super.down(p)}
more(a){
const s=this.chaosSet,flip=(k,on,off)=>{s[k]=!s[k];this.app.save.write();this.app.sound.play('click');this.say(s[k]?on:off,'',2);return true};
if(a.id==='chaos'){const r=flip('events','Chaos events on.','Chaos events off. This is almost normal pool.');if(!s.events){this.chaos.clear('off');this.g.clear();this.app.view.dim=1}return r}
if(a.id==='cinema')return flip('cinema','Cinematic camera on.','Cinematic camera off.');if(a.id==='memes')return flip('memes','Meme captions on.','Meme captions off.');
if(a.id==='npcs'){const r=flip('npcs','Background people on.','Background people off.');if(!s.npcs)for(const q of this.chaos.active.slice())if(q.def.people)this.chaos.end(q,'off');return r}return super.more?super.more(a):false;
}
pauseInfo(){return {...super.pauseInfo(),extra:[['Chaos Remote',p=>this.app.ui.remote({room:this.app.room.id,set:this.chaosSet,seen:this.app.more.seen,can:e=>this.chaos.refuse(e,{forced:true}),back:p.back,start:id=>{p.resume();this.remote(id)}}),'remote']]}}
places(){return ['china','game']}
leave(){this.gone=true;this.chaos.clear('left');this.g.free2();this.cat.free();dropMouth(this.app.view);const v=this.app.view;v.lampSwing[2]=0;v.dim=1;v.setBalls(this.gear.balls);super.leave()}
}
return {MAKERS,Mayhem}});
});
