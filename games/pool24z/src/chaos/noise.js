// The sounds of China Mode, made from tones and noise like all other effects of the game. Nothing is recorded, nobody is imitated.
// Everything runs through the special-effects channel and is held back when too much happens at once, so it can never get painfully loud.
const hz=n=>440*2**((n-69)/12);
export class Noise{
  constructor(sound,loud){this.s=sound;this.loud=loud;this.last=new Map();this.sum=0;this.at=0}
  // How loud the next one may be: each loud sound makes the following ones softer for a moment
  room(now,need){this.sum=Math.max(0,this.sum-(now-this.at)*2.2);this.at=now;const k=1/(1+this.sum*.55);this.sum+=need;return k}
  play(name,o={}){
    const s=this.s,f=SOUNDS[name],l=this.loud();if(!s.on||!f||l<=0)return;const now=s.ctx.currentTime,gap=o.gap??.05;if(now-(this.last.get(name)??-9)<gap)return;this.last.set(name,now);
    const k=(o.k??1)*l*this.room(now,BIG.has(name)?1:.3),p=o.pan??(o.x!==undefined?s.pan(o.x,o.z||0):0),r=()=>s.rnd();s.way=s.fx;
    f({T:(q,a={})=>s.tone(q,{pan:p,...a,g:(a.g??.2)*k}),H:(q,a={})=>s.hiss(q,{pan:p,...a,g:(a.g??.2)*k}),r,o,play:(n,a={})=>s.play(n,{pan:p,...a,k:(a.k??1)*k})});s.way=null;
  }
  // Somebody speaks. Nobody can understand it, the words stand on the screen.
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
  // One bar of an original march. bar: which one
  march:({T,H,o})=>{const b=(o.bar||0)%4,q=.25,M=[[67,-1,64,67,72,-1,71,72],[74,-1,71,67,69,-1,67,-1],[65,-1,69,72,76,-1,74,72],[71,74,67,71,72,-1,72,-1]][b],B=[48,43,41,43][b];M.forEach((n,i)=>{if(n>0)for(const m of [0,-12])T(hz(n+m),{t:i*q,d:q*.86,g:m?.05:.075,type:'sawtooth',cut:2100,a:.012});if(i%2===0){T(hz(B+(i%4?7:0)-12),{t:i*q,d:q*.9,g:.2,type:'triangle',cut:600});H(1900,{t:i*q+q,d:.06,g:.14,q:.8})}if(i%4===0)T(74,{t:i*q,d:.14,g:.4,to:44});if(i%4===2)H(5200,{t:i*q,d:.3,g:.08,q:.6})})},
  // One bar of an original disco line, 120 beats a minute
  groove:({T,H,o})=>{const b=(o.bar||0)%4,q=.125,N=[45,41,48,43][b];for(let i=0;i<16;i++){if(i%4===0)T(105,{t:i*q,d:.13,g:.42,to:44});if(i%4===2)H(7800,{t:i*q,d:.08,g:.08,q:.7});if(i===4||i===12)H(1700,{t:i*q,d:.13,g:.18,q:.6});if([0,3,6,8,11,14].includes(i))T(hz(N-12+(i%8===6?12:i%8===3?7:0)),{t:i*q,d:q*1.3,g:.16,type:'sawtooth',cut:700})}for(const n of [12,15+(b%2),19])for(const t of [2,6.02,10])T(hz(N+n),{t:t*q,d:.1,g:.045,type:'sawtooth',cut:2400})},
  // Slow chords for a concert that is not really one
  stage:({T,H,o})=>{const b=(o.bar||0)%4,N=[40,40,43,38][b];for(const n of [0,7,12,15,19])T(hz(N+n),{d:1.9,g:.05,type:'sawtooth',cut:700,a:.25,wet:.5});for(const t of [0,.75,1.25])T(82,{t,d:.2,g:.5,to:36});for(const t of [.5,1.5])H(1500,{t,d:.16,g:.25,q:.6,wet:.5})},
  machine:({T,H,r})=>{T(118,{d:.4,g:.13,type:'sawtooth',cut:500});H(420,{d:.4,g:.1,q:2});if(r()<.5)T(1400+r()*500,{t:r()*.3,d:.05,g:.08,type:'square',cut:2600})},
  gulp:({T})=>{T(190,{d:.14,g:.3,to:90});T(120,{t:.12,d:.16,g:.28,to:250})},
  roar:({play})=>play('roar',{k:.8}),whoosh:({play})=>play('whoosh'),paw:({play,o})=>play('paw',{n:o.n}),bones:({play,o})=>play('bones',{n:o.n}),ding:({play})=>play('ding'),tap:({play})=>play('tap'),creak:({play})=>play('creak'),win:({play})=>play('win'),rip:({play})=>play('rip'),plane:({play})=>play('plane'),chime:({play})=>play('chime'),whirr:({play})=>play('whirr'),clunk:({play})=>play('clunk')
};
export const NOISES=Object.keys(SOUNDS);
