// Every sound is calculated here, there are no sound files. Each family of sounds has its own volume: balls, cue, menu, ambience,
// special. Music from files comes from radio.js, the little band that is in here plays Crazy and China Mode.
// Balls sound where they are: left and right follow the camera. Without sound the game says the same things in captions.
import {clamp,mix,random} from './math.js';

const note=n=>440*2**((n-69)/12);
// Music for each room: speed, swing, chords (as notes), bass, and which instruments play. Original little loops.
export const TUNES={
  bay:{bpm:82,swing:.62,chords:[[50,57,60,65,69],[55,59,65,69,74],[48,55,59,64,71],[57,61,67,70,76]],scale:[62,64,65,67,69,71,72,74,77],keys:'rhodes',lead:'vibes',drums:'brush'},
  garage:{bpm:90,swing:.56,chords:[[52,59,62,67,71],[52,59,62,66,69],[45,52,60,64,67],[47,54,57,62,66]],scale:[64,67,69,71,74,76,79],keys:'organ',lead:'pluck',drums:'break'},
  train:{bpm:74,swing:.5,chords:[[45,52,55,60,64],[45,52,55,60,62],[41,48,57,60,64],[43,50,55,59,62]],scale:[69,72,74,76,79,81],keys:'pad',lead:'pluck',drums:'dub'},
  hangar:{bpm:86,swing:.5,chords:[[42,54,57,61,64],[38,50,57,61,66],[45,52,57,61,64],[40,52,56,59,66]],scale:[66,69,71,73,76,78],keys:'pad',lead:'soft',drums:'drive'},
  shanghai:{bpm:94,swing:.58,chords:[[41,53,56,60,63,67],[46,53,56,60,62],[39,51,55,58,62,65],[44,51,56,60,63]],scale:[65,67,68,70,72,75,77],keys:'rhodes',lead:'soft',drums:'house'},
  reef:{bpm:60,swing:.5,chords:[[41,53,57,60,64,71],[43,55,59,62,66],[45,52,57,60,64],[40,52,59,62,67]],scale:[69,71,72,76,79,81,83],keys:'pad',lead:'vibes',drums:''},
  lunar:{bpm:70,swing:.54,chords:[[48,55,59,64,66],[50,57,60,64,69],[45,52,59,62,66],[43,55,59,62,64]],scale:[71,74,76,78,79,83],keys:'rhodes',lead:'soft',drums:'dub'},
  show:{bpm:148,swing:.5,chords:[[38,50,53,57],[38,50,53,58],[36,48,52,55],[41,53,57,60]],scale:[62,65,67,69,72,74],keys:'stab',lead:'',drums:'rush'}
};

const MENU=new Set(['move','click','back','no','coin','cash','buy','tap']);
export class Sound{
  constructor(settings,more){this.s=settings;this.a=more;this.way=null;this.ctx=null;this.ear=[1,0];this.voices=0;this.last=new Map();this.tune=null;this.room=null;this.oncaption=null;this.rnd=random(24);this.asleep=false}
  // Browsers allow sound only after the first click or key
  unlock(){
    if(!this.opened){this.opened=true;setTimeout(()=>this.onunlock&&this.onunlock(),0)}if(this.ctx){if(this.ctx.state==='suspended'&&!this.asleep)this.ctx.resume().catch(()=>{});return}
    const A=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!A)return;
    try{
      const c=this.ctx=new A({latencyHint:'interactive'}),bus=(to)=>{const g=c.createGain();g.connect(to);return g};
      const press=c.createDynamicsCompressor();press.threshold.value=-12;press.ratio.value=5;press.release.value=.18;
      // whatever is still too loud after that is rounded off, so no peak ever leaves the speakers
      const half=c.createGain(),end=c.createWaveShaper(),round=new Float32Array(1025);half.gain.value=.5;for(let i=0;i<1025;i++){const v=(i/512-1)*2,a=Math.abs(v);round[i]=Math.sign(v)*(a<.72?a:.72+.25*Math.tanh((a-.72)/.25))}end.curve=round;press.connect(half);half.connect(end);end.connect(c.destination);this.end=end;this.all=bus(press);this.fx=bus(this.all);this.mu=bus(this.all);this.am=bus(this.all);this.balls=bus(this.all);this.cue=bus(this.all);this.menu=bus(this.all);
      const n=c.sampleRate*2,b=this.noise=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=this.rnd()*2-1;
      // a small room: a short tail for clacks and music
      const l=Math.round(c.sampleRate*1.3),ir=c.createBuffer(2,l,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<l;i++)q[i]=(this.rnd()*2-1)*(1-i/l)**3.4*(i<200?i/200:1)}this.hall=c.createConvolver();this.hall.buffer=ir;const wet=c.createGain();wet.gain.value=.16;this.hall.connect(wet);wet.connect(this.all);
      const r=this.rollSrc=c.createBufferSource();r.buffer=b;r.loop=true;this.rollF=c.createBiquadFilter();this.rollF.type='bandpass';this.rollF.frequency.value=340;this.rollF.Q.value=.8;this.rollG=c.createGain();this.rollG.gain.value=0;r.connect(this.rollF);this.rollF.connect(this.rollG);this.rollG.connect(this.balls);r.start();
      this.levels();if(this.wantTune)this.music(this.wantTune);if(this.room)this.ambience(this.room);
    }catch{this.ctx=null}
  }
  levels(){if(!this.ctx)return;const a=this.a(),t=this.ctx.currentTime,set=(g,v)=>g.gain.setTargetAtTime(v,t,.04);set(this.all,this.s.muted?0:a.master*1.1);set(this.fx,a.special**1.2*1.5);set(this.balls,a.balls**1.2*1.15);set(this.cue,a.cue**1.2*1.2);set(this.menu,a.menu**1.2*1.9);set(this.mu,this.song());set(this.am,a.ambience**1.2*1.3)}
  song(){const a=this.a();return this.hush||a.muteMusic?0:a.music**1.2*.95}
  sleep(on){this.asleep=on;if(!this.ctx)return;if(on)this.ctx.suspend().catch(()=>{});else this.ctx.resume().catch(()=>{})}
  say(text){if(text&&this.oncaption)this.oncaption(text)}
  get on(){return !!this.ctx&&this.ctx.state==='running'&&!this.s.muted}

  // ── small building blocks ──
  out(pan=0,gain=1,bus=this.way||this.fx,wet=0){const c=this.ctx,g=c.createGain();g.gain.value=gain;let to=g;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-.9,.9);g.connect(p);to=p}to.connect(bus);if(wet&&this.hall){const w=c.createGain();w.gain.value=wet;to.connect(w);w.connect(this.hall)}return g}
  tone(f,{t=0,d=.2,g=.2,type='sine',to=0,pan=0,a=.002,bus,wet=0,det=0,cut=0}={}){
    if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,o=c.createOscillator(),e=c.createGain(),end=this.out(pan,1,bus,wet);o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(8,to),at+d);o.detune.value=det;
    e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);if(cut){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=cut;o.connect(f2);f2.connect(e)}else o.connect(e);e.connect(end);o.start(at);o.stop(at+a+d+.03);this.voices++;o.onended=()=>{this.voices--;end.disconnect()};
  }
  hiss(f,{t=0,d=.1,g=.2,q=1,type='bandpass',to=0,pan=0,a=.001,bus,wet=0}={}){
    if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain(),end=this.out(pan,1,bus,wet);s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,at);if(to)b.frequency.exponentialRampToValueAtTime(to,at+d);
    e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);s.connect(b);b.connect(e);e.connect(end);s.start(at,this.rnd()*1.5);s.stop(at+a+d+.03);this.voices++;s.onended=()=>{this.voices--;end.disconnect()};
  }
  pan(x,z){return clamp((x*this.ear[0]+z*this.ear[1])/1.5,-.85,.85)}

  // ── the table ──
  // One entry of the physics log
  hear(e){if(!this.on)return;this.way=e.type==='cue'?this.cue:['portal','post','train'].includes(e.type)?this.fx:this.balls;this.sound(e);this.way=null}
  sound(e){
    const p=this.pan(e.x||0,e.z||0),v=e.v||0,now=this.ctx.currentTime;
    if(e.type==='cue'){const k=clamp(v/7,.08,1);this.hiss(1500+900*k,{d:.016+.012*k,g:.5*k**.7,q:.9,pan:p,wet:.4});this.tone(230-60*k,{d:.05,g:.4*k**.6,to:120,pan:p});this.tone(1150,{d:.02,g:.12*k,type:'triangle',pan:p})}
    else if(e.type==='hit'){
      const key=Math.round(now*160);if(this.last.get('h')===key&&(this.many=(this.many||0)+1)>3)return;if(this.last.get('h')!==key){this.last.set('h',key);this.many=0}
      const k=clamp(v/5,.012,1),g=k**.72,b=2350+(e.a*37+e.b*61)%240;this.tone(b,{d:.02+.022*g,g:.34*g,pan:p,wet:.5});this.tone(b*1.72,{d:.014+.014*g,g:.2*g*k**.25,pan:p});if(k>.12)this.tone(b*2.66,{d:.012,g:.12*g*k**.4,pan:p});this.hiss(4600,{d:.006+.006*g,g:.35*g,q:.6,pan:p,wet:.5});if(k>.5)this.tone(420,{d:.03,g:.2*k,to:240,pan:p});
    }
    else if(e.type==='rail'){const k=clamp(v/4,.02,1);this.tone(118,{d:.07+.05*k,g:.42*k**.7,to:72,pan:p});this.hiss(420,{d:.045,g:.32*k**.8,q:.8,pan:p});if(k>.4)this.tone(56,{d:.13,g:.25*k,pan:p})}
    else if(e.type==='jaw'){const k=clamp(v/3,.05,1);this.tone(196,{d:.05,g:.32*k**.7,to:120,pan:p});this.hiss(900,{d:.03,g:.3*k,q:1.1,pan:p,wet:.4})}
    else if(e.type==='pot'){const k=clamp(v/3,.12,1);this.hiss(520,{d:.13,g:.5*k**.5,q:.7,type:'lowpass',pan:p,wet:.4});this.tone(92,{d:.16,g:.5*k**.4,to:52,pan:p,t:.015})}
    else if(e.type==='leather'){this.hiss(700,{d:.05,g:.22,q:.7,pan:p})}
    else if(e.type==='down'){this.hiss(260,{t:.1,d:.7,g:.12,q:2.4,pan:p*.6,to:340});this.tone(1500,{t:.95,d:.02,g:.06,pan:-.2});this.tone(170,{t:.95,d:.05,g:.1,pan:-.2})}
    else if(e.type==='portal'){this.tone(420,{d:.35,g:.16,to:1300,type:'triangle',pan:p,wet:.8});this.tone(840,{d:.3,g:.08,to:2500,pan:p,wet:.8})}
    else if(e.type==='post'){this.tone(660+110*e.b,{d:.18,g:.22,type:'square',cut:2400,pan:p,wet:.4});this.tone(1320+220*e.b,{d:.25,g:.14,pan:p});this.hiss(300,{d:.05,g:.3,pan:p})}
    else if(e.type==='train'){this.tone(300,{d:.09,g:.2,to:180,type:'square',cut:900,pan:p})}
  }
  // The quiet sound of rolling, louder the faster the balls are
  rolling(sim){if(!this.on||!this.rollG)return;let e=0,f=0;if(sim)for(let i=0;i<16;i++)if(sim.state[i]===2){const v=Math.hypot(sim.vx[i],sim.vz[i]);e+=v;f=Math.max(f,v)}const t=this.ctx.currentTime;this.rollG.gain.setTargetAtTime(clamp(e*.016,0,.075),t,.05);this.rollF.frequency.setTargetAtTime(240+clamp(f,0,5)*150,t,.06)}

  // ── signals of the game. Each has a name, and some have a caption. ──
  play(name,o={}){
    if(o.say)this.say(o.say);if(!this.on)return;this.way=MENU.has(name)?this.menu:this.fx;const T=(...a)=>this.tone(...a),H=(...a)=>this.hiss(...a),p=o.pan||0,k=o.k??1,t=o.t||0;
    const bell=(f,d=1.4,g=.16,at=0)=>{for(const [m,q] of [[1,1],[2.01,.5],[2.99,.32],[4.2,.2],[5.4,.1]])T(f*m,{t:t+at,d:d/(m**.6),g:g*q*k,pan:p,wet:.6})};
    ({
      move:()=>T(520,{d:.03,g:.05,type:'triangle'}),click:()=>{T(660,{d:.05,g:.1,type:'triangle'});H(2600,{d:.012,g:.1})},back:()=>T(430,{d:.07,g:.09,to:330,type:'triangle'}),no:()=>{T(170,{d:.14,g:.16,type:'square',cut:700});T(150,{t:.09,d:.16,g:.16,type:'square',cut:700})},
      coin:()=>{T(1318,{t,d:.12,g:.13,type:'triangle'});T(1976,{t:t+.07,d:.38,g:.15,type:'triangle',wet:.5})},cash:()=>{H(3000,{d:.05,g:.25});bell(2093,.9,.16,.06);H(1800,{t:.16,d:.12,g:.2,q:3})},buy:()=>{bell(1047,.8,.13);bell(1568,1,.13,.09);T(131,{d:.2,g:.2})},
      win:()=>[0,4,7,11,14].forEach((n,i)=>T(note(62+n),{t:i*.09,d:.8,g:.13,type:'triangle',wet:.7})),lose:()=>[0,-3,-7].forEach((n,i)=>T(note(57+n),{t:i*.16,d:.5,g:.13,type:'triangle',wet:.5})),
      good:()=>{T(784,{d:.12,g:.11,type:'triangle'});T(1175,{t:.08,d:.3,g:.12,type:'triangle',wet:.5})},foul:()=>{T(220,{d:.16,g:.16,to:165,type:'triangle'});T(165,{t:.13,d:.28,g:.16,to:124,type:'triangle'})},
      secret:()=>[0,7,12,16,19,24].forEach((n,i)=>T(note(72+n),{t:i*.07,d:.7-.05*i,g:.1,wet:.8})),mark:()=>[0,4,7,12,16,19,24].forEach((n,i)=>{T(note(60+n),{t:i*.1,d:1,g:.12,type:'triangle',wet:.8});T(note(48+n),{t:i*.1,d:.6,g:.08})}),
      tram:()=>{bell(1244,.7,.16);bell(1244,.7,.16,.24)},bell:()=>bell(o.f||880,1.6,.2),knock:()=>{for(const a of [0,.16])H(700,{t:a,d:.05,g:.3,q:2})},print:()=>{for(let i=0;i<9;i++)H(2300,{t:i*.055,d:.03,g:.13,q:4})},paper:()=>H(3200,{d:.22,g:.12,q:.7,to:1800}),pop:()=>T(300,{d:.08,g:.25,to:820}),
      riff:()=>[0,3,7,10].forEach((n,i)=>bell(note(74+n),.9,.12,i*.17)),engine:()=>{for(let i=0;i<14;i++)T(48+i*4,{t:.05+i*.06,d:.12,g:.28,type:'sawtooth',cut:420});H(200,{t:.05,d:1.1,g:.3,q:.8,type:'lowpass',to:700})},whirr:()=>H(500,{d:.9,g:.16,q:3,to:240}),
      squeak:()=>{T(1400,{d:.16,g:.09,to:2300,type:'triangle',pan:p});T(1900,{t:.14,d:.12,g:.07,to:1500,type:'triangle',pan:p})},clunk:()=>{T(140,{d:.12,g:.35,to:70});H(900,{d:.05,g:.25})},horn:()=>{T(155,{d:1.5,g:.14,type:'sawtooth',cut:600,a:.12,wet:.8});T(196,{d:1.5,g:.12,type:'sawtooth',cut:600,a:.12,wet:.8})},
      chime:()=>{bell(988,1.3,.14);bell(784,1.6,.14,.32)},bubbles:()=>{for(let i=0;i<12;i++)T(300+this.rnd()*500,{t:this.rnd()*.8,d:.07,g:.07,to:900+this.rnd()*600})},plane:()=>{H(260,{d:2.2,g:.24,q:1.4,to:900,a:.5});T(92,{d:2.2,g:.12,to:190,type:'sawtooth',cut:500,a:.4})},wind:()=>H(420,{d:1.6,g:.2,q:.8,to:900,a:.5}),
      tap:()=>{T(1720,{d:.03,g:.14,pan:p});T(2600,{d:.02,g:.06,pan:p})},stamp:()=>{T(90,{d:.12,g:.5,to:50});H(1200,{d:.05,g:.3})},rope:()=>{H(500,{d:.3,g:.12,to:900});bell(1760,.5,.08,.22)},camera:()=>{H(3500,{d:.03,g:.3});H(2500,{t:.08,d:.04,g:.25})},tick:()=>H(3800,{d:.01,g:.2,q:2}),
      train:()=>{for(let i=0;i<8;i++){H(500,{t:i*.16,d:.05,g:.13,q:2,pan:p});H(380,{t:i*.16+.06,d:.05,g:.13,q:2,pan:p})}},toot:()=>{T(740,{d:.22,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{d:.22,g:.08,type:'square',cut:2200,pan:p,a:.02});T(740,{t:.3,d:.34,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{t:.3,d:.34,g:.08,type:'square',cut:2200,pan:p,a:.02})},
      crossing:()=>{T(698,{d:.12,g:.06,type:'square',cut:1800});T(587,{t:.36,d:.12,g:.06,type:'square',cut:1800})},charge:()=>T(110,{d:.25,g:.24,to:660,type:'sawtooth',cut:1600,pan:p}),
      // China Mode
      boom:()=>{T(74,{d:1.5,g:1*k,to:22});H(130,{d:1.1,g:.95*k,q:.5,type:'lowpass',to:46});H(1700,{d:.24,g:.4*k,q:.4});T(150,{d:.25,g:.5*k,to:45,type:'triangle'})},shadow:()=>{T(41,{d:1.1,g:.55,a:.5,type:'sawtooth',cut:160});H(180,{d:1,g:.3,a:.6,q:.7,to:420})},fall:()=>T(1250,{d:.75,g:.14,to:210,type:'triangle',a:.04}),crack:()=>{H(2400,{d:.2,g:.6,q:.5});for(let i=0;i<8;i++)T(1500+this.rnd()*2600,{t:this.rnd()*.2,d:.05,g:.14})},
      paw:()=>{const f=[64,55,72,49][(o.n||0)%4];T(f*1.7,{d:.15,g:.75*k,to:f*.7,pan:p});H(240,{d:.07,g:.35*k,type:'lowpass',pan:p})},roar:()=>{for(const [f,g] of [[86,.42],[131,.3],[173,.22]])T(f,{d:.85,g:g*k,to:f*.62,type:'sawtooth',cut:760,a:.06,pan:p,wet:.5});H(560,{d:.8,g:.5*k,q:.8,to:240,a:.05,pan:p,wet:.5})},whoosh:()=>H(500,{d:.34,g:.4*k,q:1.2,to:1900,a:.1,pan:p}),
      bones:()=>{for(let i=0;i<4;i++)T([620,820,700,930][(i+(o.n||0))%4],{t:i*.028,d:.035,g:.17*k,type:'triangle',pan:p})},slip:()=>{T(1700,{d:.5,g:.16,to:340,type:'triangle',pan:p});H(1100,{d:.45,g:.2,q:3,to:600,pan:p})},shoe:()=>{T(210,{d:.07,g:.36*k,to:150,pan:p});H(1300,{d:.04,g:.2*k,pan:p})},ramp:()=>{T(180,{d:.18,g:.16,to:420,type:'square',cut:900,pan:p});H(900,{d:.12,g:.2,pan:p})},
      plop:()=>T(note([62,65,69,72,74,77][(o.n||0)%6]),{t,d:.18,g:.2,type:'triangle',pan:p,wet:.4}),lift:()=>{H(170,{d:1.5,g:.35,q:.8,a:.3});for(let i=0;i<9;i++)H(900,{t:i*.16,d:.03,g:.12,q:3})},ding:()=>bell(1175,1.5,.22),rip:()=>H(1500,{d:.5,g:.5,q:.6,to:3800,a:.05}),creak:()=>{for(let i=0;i<16;i++)T(120+i*6,{t:i*.05,d:.04,g:.12,type:'sawtooth',cut:900})},
      punch:()=>{H(900,{d:.2,g:.6,q:.5});T(110,{d:.3,g:.7,to:45})},fingertap:()=>{T(2350,{d:.05,g:.34,wet:1});H(4600,{d:.01,g:.3})},hop:()=>T(260,{d:.1,g:.16,to:520,type:'triangle'})
    }[name]||(()=>{}))();this.way=null;
  }
  // Somebody announces something. You cannot understand it, like in every real station.
  voice(syllables=9,o={}){
    if(o.say)this.say(o.say);if(!this.on)return;const c=this.ctx,b=o.bus||this.am;let t=.06;for(let i=0;i<syllables;i++){const f=o.f||132,h=f*(1+.13*Math.sin(i*1.9)),d=.1+this.rnd()*.09,[a,e]=[[700,1200],[320,2200],[500,900],[400,1900],[620,1050]][Math.floor(this.rnd()*5)];
      const at=c.currentTime+t,osc=c.createOscillator(),g=c.createGain(),end=this.out(o.pan||0,.75,b,.9);osc.type='sawtooth';osc.frequency.setValueAtTime(h,at);osc.frequency.linearRampToValueAtTime(h*.93,at+d);for(const [fr,q] of [[a,.8],[e,.4]]){const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=6;const w=c.createGain();w.gain.value=q;osc.connect(bp);bp.connect(w);w.connect(g)}g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.5,at+.02);g.gain.setValueAtTime(.5,at+d*.7);g.gain.linearRampToValueAtTime(0,at+d);g.connect(end);osc.start(at);osc.stop(at+d+.02);t+=d+(this.rnd()<.22?.13:.025)}
  }

  // ── music: a little band that improvises over four chords ──
  music(name){this.wantTune=name;if(!this.ctx)return;if(!name){this.tune=null;return}if(this.tuneName===name&&this.tune)return;this.tuneName=name;this.tune={...TUNES[name]||TUNES.bay,step:0,at:this.ctx.currentTime+.25,rnd:random(name.length*97+3),last:4,motif:[]}}
  quiet(on,fast=.03){this.hush=on;if(!this.ctx)return;this.mu.gain.cancelScheduledValues(this.ctx.currentTime);this.mu.gain.setTargetAtTime(this.song(),this.ctx.currentTime,fast)}
  // Called for every picture: writes the next notes a moment ahead
  pump(){
    const m=this.tune;if(!this.on||!m)return;const now=this.ctx.currentTime,q=60/m.bpm/4;if(m.at<now-.5)m.at=now+.1;
    while(m.at<now+.22){const s=m.step%64,bar=s>>4,b=s%16,late=b%2?(m.swing-.5)*2*q:0;this.band(m,bar,b,m.at+late-now,q);m.step++;m.at+=q}
  }
  band(m,bar,b,t,q){
    const c=m.chords[bar%m.chords.length],r=m.rnd,B=this.mu,T=(f,o)=>this.tone(f,{...o,bus:B,t:o.t??t}),H=(f,o)=>this.hiss(f,{...o,bus:B,t:o.t??t}),sec=m.step>>6,full=m.drums==='rush';
    // chords
    if(m.keys==='pad'){if(b===0)c.slice(1).forEach((n,i)=>{T(note(n),{d:q*15,g:.034,type:'sawtooth',cut:620,a:q*3,det:i%2?6:-6});T(note(n),{d:q*15,g:.05,a:q*2})})}
    else if(m.keys==='stab'){if(b%4===2)c.slice(1).forEach(n=>T(note(n+12),{d:.09,g:.05,type:'sawtooth',cut:1700}))}
    else if((b===0||(b===6&&r()<.6)||(b===10&&r()<.35))&&c)c.slice(1).forEach((n,i)=>{const g=(b?.6:1)*.062;if(m.keys==='organ'){T(note(n),{d:q*(b?2:5),g:g*.8,type:'triangle',a:.008});T(note(n+12),{d:q*(b?2:4),g:g*.3})}else{T(note(n),{d:q*(b?5:12),g,t:t+i*.008,wet:.3});T(note(n)*2.003,{d:q*3,g:g*.3,t:t+i*.008});T(note(n)*7.01,{d:.05,g:g*.12,t:t+i*.008})}});
    // bass
    const low=c[0]-(c[0]>47?12:0),walk=[low,low+7,low+12,low+7];if(full?b%2===0:m.drums==='house'?b%4===2||b===0:b===0||b===8&&r()<.8||b===11&&r()<.4)T(note(full?low+(b%8===6?12:0):b?walk[(b>>2)%4]:low),{d:q*(full?1.4:b?3:6),g:.2,type:'triangle',cut:520,a:.006});
    // drums
    const d=m.drums;if(d==='brush'){if(b%4===0)H(5200,{d:.12,g:.045,q:.5});if(b%8===4)H(2600,{d:.14,g:.075,q:.6});if(b%4===3&&r()<.7)H(7000,{d:.05,g:.035,q:.7});if(b===0)T(62,{d:.12,g:.16,to:44})}
    else if(d==='break'){if(b===0||b===10||b===7&&r()<.5)T(88,{d:.14,g:.3,to:42});if(b===4||b===12)H(1700,{d:.12,g:.17,q:.6});if(b%2===0)H(8000,{d:.03,g:.045,q:.8})}
    else if(d==='dub'){if(b===0||b===10)T(70,{d:.2,g:.26,to:38});if(b===8)H(1300,{d:.18,g:.1,q:.9,wet:.9});if(b%4===2)H(7500,{d:.035,g:.03,q:.8})}
    else if(d==='drive'||d==='house'){if(b%4===0)T(96,{d:.13,g:.25,to:44});if(b%8===4)H(1900,{d:.1,g:.1,q:.6});if(b%4===2)H(8200,{d:.05,g:.05,q:.7})}
    else if(full){if(b%4===0)T(120,{d:.12,g:.42,to:44});if(b%8===4)H(1800,{d:.13,g:.26,q:.5});H(8800,{d:.025,g:b%2?.03:.055,q:.8});if(bar===3&&b>11)T(180-b*6,{d:.08,g:.2,to:80})}
    // melody: short ideas that come back
    if(!m.lead||sec%4===0)return;if(m.step%16===0&&bar%2===0){m.motif=[];let i=m.last;for(let k=0;k<16;k++)if(k%2===0&&r()<.3){i=clamp(i+Math.round((r()-.5)*4.4),0,m.scale.length-1);m.motif.push([k,i])}m.last=i}
    for(const [k,i] of m.motif)if(k===b&&r()<.92){const f=note(m.scale[i]+(bar%4===3&&k>10?-12:0));if(m.lead==='vibes'){T(f,{d:1.1,g:.055,wet:.7});T(f*3.98,{d:.16,g:.018})}else if(m.lead==='pluck'){T(f,{d:.26,g:.055,type:'triangle',wet:.6});T(f*2,{d:.08,g:.02})}else{T(f,{d:.6,g:.045,type:'triangle',a:.03,wet:.8,cut:2400})}}
  }

  // ── the sound of a room ──
  // sound: {hum: [[filter, frequency, q, loudness], …], now and then: [[seconds, seconds, function]]}
  ambience(room){
    this.room=room;if(!this.ctx)return;for(const n of this.hums||[]){try{n.g.gain.setTargetAtTime(0,this.ctx.currentTime,.25);n.s.stop(this.ctx.currentTime+1.4)}catch{}}this.hums=[];if(!room||!room.sound)return;const c=this.ctx;
    for(const [type,f,q,g] of room.sound.hum||[]){const s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.value=0;e.gain.setTargetAtTime(g,c.currentTime,.6);s.connect(b);b.connect(e);e.connect(this.am);s.start(0,this.rnd());this.hums.push({s,g:e})}
    this.next=(room.sound.now||[]).map(([a,b,f])=>({a,b,f,t:mix(a,b,this.rnd())*.6}));
  }
  // Now and then something happens in the distance. Never while somebody lines up the last ball: calm=true skips it.
  life(dt,calm=false){if(!this.room||!this.next)return;for(const n of this.next){n.t-=dt;if(n.t<=0){n.t=mix(n.a,n.b,this.rnd());if(!calm)n.f(this)}}}
  far(f,o){this.tone(f,{...o,bus:this.am})}
  farHiss(f,o){this.hiss(f,{...o,bus:this.am})}
}
