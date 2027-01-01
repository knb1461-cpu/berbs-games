// 24Z FM: the six tracks of the soundtrack, which one plays where, and the change from one to the next. Two players take turns:
// the old track fades out while the new one fades in. The band of sound.js still plays Crazy and China Mode.
import {clamp} from './math.js';
import {sleeping} from './parts.js';

// gain: some tracks are louder than others. This brings them to the same loudness.
export const TRACKS=[
  {id:'friday',name:'Friday Theme',use:'Main menu',file:'friday-theme.mp3',gain:.92},
  {id:'wednesday',name:'Wednesday Theme',use:'Normal match',file:'wednesday-theme.mp3',gain:1},
  {id:'tuesday',name:'Tuesday Theme',use:'Practice and tutorial',file:'tuesday-theme.mp3',gain:.92},
  {id:'shop',name:'Shop',use:'Shop',file:'shop.mp3',gain:.78},
  {id:'idk',name:'Shop IDK',use:'Shop, if you are very lucky',file:'shop-idk.m4a',gain:1.05,hidden:true},
  {id:'zone',name:'Zone',use:'Loading',file:'zone-backrooms.mp3',gain:1.6,loading:true}      // never on the radio, never in a game
];
export const track=id=>TRACKS.find(t=>t.id===id);
export const FADE=1.5,REROLL=30,RARE=.01;
// What plays where when the radio is on automatic. band: the little band of the game, with the music these modes always had
const PLACES={menu:'friday',normal:'wednesday',practice:'tuesday',tutorial:'tuesday',shop:'shop',crazy:'band:crazy',china:'band:show',breaks:'band:room'};
// The shop: 99 of 100 visits have the normal music. Within half a minute the answer stays the same, so running in and out does not help.
export function shopTrack(n,now,rnd=Math.random){if(n.shopRoll&&now-n.shopRoll<REROLL*1000&&now>=n.shopRoll)return n.shopPick===2?'idk':'shop';n.shopRoll=now;n.shopPick=rnd()<RARE?2:1;return n.shopPick===2?'idk':'shop'}

class Deck{
  constructor(r){this.r=r;this.id=null;this.level=0;this.to=0;this.speed=1/FADE;this.el=null;this.g=null}
  // The element is made when it is needed the first time
  load(id){
    const r=this.r,t=track(id);if(!this.el){const e=this.el=new Audio();e.preload='auto';e.preservesPitch=e.mozPreservesPitch=e.webkitPreservesPitch=false;e.addEventListener('error',()=>{if(this.id)r.broken(this)})}
    this.wire();this.id=id;this.ready=false;if(this.el.dataset.id!==id){this.el.dataset.id=id;this.el.src=r.base+t.file}
  }
  // Through the mixer, so that effects work. A page from the disk may not do that, so there the element sets its own volume.
  wire(){const s=this.r.s;if(this.g||!s.ctx||!this.r.mixed||!this.el)return;try{const n=s.ctx.createMediaElementSource(this.el);this.g=s.ctx.createGain();this.g.gain.value=0;n.connect(this.g);this.g.connect(this.r.input())}catch{this.r.mixed=false}}
  apply(){
    if(!this.el)return;const t=track(this.id),v=this.level*this.level*(3-2*this.level)*(t?t.gain:1);if(this.g){this.el.volume=1;this.g.gain.setTargetAtTime(v,this.r.s.ctx.currentTime,.02)}else this.el.volume=clamp(v*this.r.loud(),0,1);
  }
  stop(){if(this.id&&this.el){this.r.at[this.id]=this.el.currentTime;this.el.pause()}this.id=null;this.level=this.to=0;this.apply()}
}

export class Radio{
  constructor(app,{base='audio/',rnd=Math.random,now=()=>Date.now()}={}){
    this.app=app;this.s=app.sound;this.base=base;this.rnd=rnd;this.now=now;this.decks=[new Deck(this),new Deck(this)];this.cur=0;this.at={};this.place=null;this.target=null;this.loading=false;this.bad=new Set();this.paused=false;this.blocked=false;this.hidden=false;this.lull=1;this.lulled=false;this.hold=0;this.rate=1;this.idle=0;this.reversed=0;this.onchange=()=>{};this.onnew=()=>{};
    this.mixed=typeof location!=='undefined'&&/^http/.test(location.protocol);this.last=performance.now();if(typeof setInterval!=='undefined')this.timer=setInterval(()=>this.step(),60);
    for(const e of ['pointerdown','keydown','wheel','touchstart'])addEventListener(e,()=>{this.idle=0},{capture:true,passive:true});let moved=0;addEventListener('pointermove',()=>{const t=performance.now();if(t-moved>500){moved=t;this.idle=0}},{passive:true});
  }
  get o(){return this.app.more.radio}
  get heard(){return this.app.more.heard.idk}
  // The tracks that are on the radio
  get list(){return TRACKS.filter(t=>!t.loading&&(!t.hidden||this.heard))}
  get deck(){return this.decks[this.cur]}
  // What plays right now: the id of a track, 'band:…' or null
  get playing(){return this.target}
  get running(){return !this.paused&&!this.blocked&&!!this.target}
  loud(){const a=this.app.more.audio;return this.app.data.settings.muted||a.muteMusic||this.s.hush?0:a.master*a.music**1.2*1.15*this.lull}

  // ── the way of the music through the mixer ──
  input(){
    if(this.in)return this.in;const c=this.s.ctx;this.in=c.createGain();this.bass=c.createBiquadFilter();this.bass.type='lowshelf';this.bass.frequency.value=130;this.bass.gain.value=0;this.low=c.createBiquadFilter();this.low.type='lowpass';this.low.frequency.value=19000;this.low.Q.value=.4;this.high=c.createBiquadFilter();this.high.type='highpass';this.high.frequency.value=10;
    this.dry=c.createGain();this.wet=c.createGain();this.wet.gain.value=0;const d=c.createWaveShaper(),q=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;q[i]=Math.tanh(x*7)*.55}d.curve=q;this.lullG=c.createGain();
    this.in.connect(this.bass);this.bass.connect(this.low);this.low.connect(this.high);this.high.connect(this.dry);this.high.connect(d);d.connect(this.wet);this.dry.connect(this.lullG);this.wet.connect(this.lullG);this.lullG.connect(this.s.mu);return this.in;
  }

  // ── what should play ──
  // where: one of PLACES, or 'load' while the loading screen is open
  go(where){
    if(where==='load'){this.loading=true;this.pick('zone',{fade:.5,from:0,quiet:true});return}
    const same=this.place===where&&!this.loading;this.loading=false;this.place=where;if(same&&this.target)return;
    if(where==='shop'){const id=shopTrack(this.app.more.n,this.now(),this.rnd);this.shopId=id;this.app.save.write()}this.follow();
  }
  // Automatic: the music of this place. By hand: what somebody chose, everywhere except on the loading screen
  follow(fade){if(this.loading||!this.place)return;const a=this.o.mode==='auto';this.pick(a?this.place==='shop'?this.shopId||'shop':PLACES[this.place]||'friday':this.known(this.o.track),{fade})}
  known(id){return this.list.some(t=>t.id===id)?id:'friday'}
  pick(id,{fade=FADE,from=null,quiet=false,again=false}={}){
    if(this.target===id&&!again){if(this.paused)this.onchange();return}const t=track(id);this.target=id;
    if(!t||this.bad.has(id)){this.decks.forEach(d=>{d.to=0;d.speed=1/fade});const n=id&&id.startsWith('band:')?id.slice(5):'room';this.band(this.loading?null:n==='show'?'show':n==='crazy'?'room':n);this.onchange();return}
    this.band(null);const old=this.deck,now=this.decks[1-this.cur];if(again||old.id){old.to=0;old.speed=1/fade;this.cur=1-this.cur}const d=again||old.id?now:old;if(d.id)d.stop();d.load(id);d.level=0;d.to=1;d.speed=1/fade;this.from=from??(again?0:this.at[id]||0);d.begin=this.from;this.start(d);
    if(!quiet&&!again)this.fresh=id;if(id==='idk')this.idkT=0;this.onchange();
  }
  // The band plays the music of the room, or the fast one of China Mode
  band(name){const s=this.s;this.bandName=name;s.music(!name||this.paused?null:name==='show'?'show':this.app.worn?.room)}
  start(d){
    if(!d.el||!d.id||this.paused||this.hidden)return;const e=d.el,id=d.id,go=()=>{if(d.id!==id)return;if(d.begin){const k=d.begin;d.begin=0;try{if(k>.2&&k<(e.duration||1e9)-4)e.currentTime=k}catch{}}else if(d.begin===0&&e.currentTime>.2&&!d.started)try{e.currentTime=0}catch{}d.started=true};d.started=false;
    if(e.readyState>0)go();else e.addEventListener('loadedmetadata',go,{once:true});const p=e.play();if(p)p.then(()=>{if(d.id!==id)return;this.blocked=false;d.ready=true;if(this.fresh===id){this.fresh=null;if(id!=='idk'&&id!=='zone')this.onnew(track(id))}this.onchange()},x=>{if(x&&x.name==='NotAllowedError'){this.blocked=true;this.onchange()}});
  }
  // A file that is not there: the band of the room plays instead, and the radio says so
  broken(d){const id=d.id;if(!id||this.bad.has(id))return;console.warn('pool24z: no music file for '+id);this.bad.add(id);d.id=null;d.level=d.to=0;if(this.target===id){this.target=null;if(!this.loading)this.follow();if(!this.target)this.pick('band:room')}this.onchange()}
  // The first click or key: now the browser allows sound
  unlock(){for(const d of this.decks)d.wire();if(this.blocked||!this.ok){this.ok=true;this.blocked=false;for(const d of this.decks)if(d.id&&d.to)this.start(d)}}

  // ── buttons ──
  toggle(){this.paused=!this.paused;if(this.paused){for(const d of this.decks)d.el&&d.el.pause();this.s.music(null)}else if(this.target&&track(this.target)&&!this.bad.has(this.target)){for(const d of this.decks)if(d.id&&d.to){d.begin=null;this.resume(d)}}else this.band(this.bandName);this.app.ui.say(this.paused?'Music paused':'Music on','',1.5);this.onchange()}
  resume(d){if(d.el&&d.id&&!this.paused&&!this.hidden){const p=d.el.play();p&&p.catch(x=>{if(x&&x.name==='NotAllowedError')this.blocked=true})}}
  choose(id){this.o.mode='manual';this.o.track=id;this.app.save.write();this.paused=false;this.at[id]=0;if(this.loading){this.onchange();return}this.pick(id)}
  mode(m){this.o.mode=m;if(m==='manual'&&track(this.target)&&!track(this.target).loading)this.o.track=this.target;this.app.save.write();this.follow();this.onchange()}
  step1(d){const l=this.list.filter(t=>!this.bad.has(t.id));if(!l.length)return null;const at=l.findIndex(t=>t.id===this.target);if(this.o.shuffle&&d>0&&l.length>1){let k;do k=Math.floor(this.rnd()*l.length);while(k===at);return l[k].id}return l[((at<0?(d>0?-1:0):at)+d+l.length)%l.length].id}
  next(say=false){const id=this.step1(1);if(!id)return;this.choose(id);if(say)this.fresh=this.fresh||id}
  prev(){const d=this.deck;if(d.el&&d.id&&d.el.currentTime>4){d.el.currentTime=0;this.onchange();return}const id=this.step1(-1);if(id)this.choose(id)}
  repeat(){const l=['all','one','off'];this.o.repeat=l[(l.indexOf(this.o.repeat)+1)%3];this.app.save.write();this.onchange()}
  shuffle(){this.o.shuffle=!this.o.shuffle;this.app.save.write();this.onchange()}
  get time(){const d=this.deck;return d.el&&d.id?[d.el.currentTime||0,d.el.duration||0]:[0,0]}
  seek(k){const d=this.deck;if(d.el&&d.id&&d.el.duration)d.el.currentTime=clamp(k,0,.995)*d.el.duration}

  // ── time ──
  // Runs on its own, so music also fades while the picture stands still
  step(){
    const t=performance.now(),dt=Math.min(.5,(t-this.last)/1000);this.last=t;if(this.hidden)return;
    for(const d of this.decks)if(d.id){const was=d.level;d.level=d.level<d.to?Math.min(d.to,d.level+dt*d.speed):Math.max(d.to,d.level-dt*d.speed);if(!d.g||was!==d.level)d.apply();if(!d.to&&!d.level)d.stop()}
    const d=this.deck,e=d.el;if(!this.paused&&d.id&&d.to&&e&&e.duration&&!e.paused&&e.duration-e.currentTime<FADE+.1)this.ended(d);
    const want=(this.lulled&&!this.loading?.62:1)*(this.softT>t&&!this.loading?this.softK:1);this.lull+=clamp(want-this.lull,-dt*1.2,dt*1.2);if(this.lullG)this.lullG.gain.setTargetAtTime(this.lull*(this.reversed?0:1),this.s.ctx.currentTime,.05);
    this.idle+=dt;this.sleepy(dt);if(this.hold>0&&(this.hold-=dt)<=0){this.hold=0;this.s.quiet(false,.5)}
    if(this.target==='idk'&&d.ready&&!this.paused){this.idkT=(this.idkT||0)+dt;if(!this.heard){this.app.more.heard.idk=true;this.app.save.write();this.onchange()}if(this.idkT>7&&!this.told){this.told=true;this.app.achieve&&this.app.achieve('shopmusic')}}
  }
  // A track is over in a moment: it fades into itself, or into the next one
  ended(d){
    if(this.loading||this.o.mode==='auto'||this.o.repeat==='one'){this.pick(d.id,{again:true});return}if(this.o.repeat==='off'&&!this.o.shuffle){const l=this.list;if(l[l.length-1].id===d.id){d.to=0;this.target=null;this.place&&(this.over=true);this.onchange();return}}const id=this.step1(1);this.o.track=id;this.at[id]=0;this.pick(id);
  }
  aiming(on){this.lulled=on}
  // Something else makes music for a moment: softer until so many seconds from now
  soft(k,sec=.5){this.softK=k;this.softT=performance.now()+sec*1000}
  sleep(on){this.hidden=on;if(on)for(const d of this.decks)d.el&&d.el.pause();else{this.last=performance.now();if(!this.paused)for(const d of this.decks)if(d.id&&d.to)this.resume(d)}}
  levels(){for(const d of this.decks)if(d.id&&!d.g)d.apply()}

  // ── surprises ──
  get clean(){return this.app.more.audio.clean}
  speed(k){this.rate=k;for(const d of this.decks)if(d.el)d.el.playbackRate=k}
  // Nobody has touched anything for a while: the DJ falls asleep
  sleepy(dt){
    const on=this.idle>75&&!this.loading&&!this.clean&&!!track(this.target)&&!this.paused;if(on&&!this.nap){this.nap=true;this.s.say('The DJ of 24Z FM is falling asleep');this.app.ui.fm&&this.app.ui.fm.note('The DJ fell asleep.');this.app.count&&this.app.count('sleepy')}if(!on&&this.nap){this.nap=false;this.s.say('The DJ wakes up')}
    const to=on?.74:1;if(Math.abs(this.rate-to)>.002)this.speed(this.rate+clamp(to-this.rate,-dt*.03,dt*.6));
  }
  under(on){if(this.wet1===on)return;this.wet1=on;if(this.low&&!this.broke)this.low.frequency.setTargetAtTime(on&&!this.clean?620:19000,this.s.ctx.currentTime,.4)}
  thump(){if(this.clean)return;const s=this.s;s.tone(58,{d:.9,g:.5,to:34});if(!this.bass)return;const t=s.ctx.currentTime,g=this.bass.gain;g.cancelScheduledValues(t);g.setTargetAtTime(9,t,.06);g.setTargetAtTime(0,t+1.8,.5)}
  // Somebody hit the logo too often
  breakIt(sec=11){
    if(this.broke)return;this.broke=true;const s=this.s;this.app.ui.fm&&this.app.ui.fm.note('Signal lost…');s.say('The radio crackles and distorts');for(let i=0;i<Math.round(sec*2.4);i++)s.hiss(1800+Math.random()*3000,{t:i/2.4+Math.random()*.2,d:.05+Math.random()*.22,g:.05+Math.random()*.06,q:.6,bus:s.mu});
    const c=s.ctx;if(this.in&&c&&!this.clean){const t=c.currentTime;this.wet.gain.setTargetAtTime(.5,t,.05);this.dry.gain.setTargetAtTime(.25,t,.05);this.high.frequency.setTargetAtTime(480,t,.1);this.low.frequency.setTargetAtTime(2300,t,.1)}
    clearTimeout(this.fixT);this.fixT=setTimeout(()=>{this.broke=false;if(this.in){const t=this.s.ctx.currentTime;this.wet.gain.setTargetAtTime(0,t,.3);this.dry.gain.setTargetAtTime(1,t,.3);this.high.frequency.setTargetAtTime(10,t,.3);this.low.frequency.setTargetAtTime(this.wet1&&!this.clean?620:19000,t,.3)}this.app.ui.fm&&this.app.ui.fm.note('We are back.')},sec*1000);
  }
  // The whole soundtrack is gone for a moment, then it comes back
  silence(sec=8){if(this.hold>0)return false;this.hold=sec;this.s.quiet(true,.25);this.s.say('Complete silence');return true}
  // Plays a few seconds of a track backwards. Only mp3: a piece out of the middle can be opened without the rest.
  async backwards(sec=6){
    const s=this.s,c=s.ctx;if(!c||this.reversed||this.clean||!s.on)return false;this.reversed=1;const id=track(this.target)&&/mp3$/.test(track(this.target).file)&&!track(this.target).loading?this.target:'wednesday';
    try{
      if(!this.mixed)throw 0;const r=await fetch(this.base+track(id).file);if(!r.ok)throw 0;const all=await r.arrayBuffer(),n=Math.min(all.byteLength,420000),from=Math.floor((all.byteLength-n)*(.2+.5*this.rnd())),b=await c.decodeAudioData(all.slice(from,from+n)),len=Math.min(b.length,Math.round(b.sampleRate*sec)),o=c.createBuffer(b.numberOfChannels,len,b.sampleRate);
      for(let k=0;k<b.numberOfChannels;k++){const x=b.getChannelData(k),y=o.getChannelData(k),e=b.length-1;for(let i=0;i<len;i++)y[i]=x[e-i]}
      const q=c.createBufferSource(),g=c.createGain(),t=c.currentTime;q.buffer=o;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.3);g.gain.setValueAtTime(.9,t+len/b.sampleRate-.5);g.gain.linearRampToValueAtTime(0,t+len/b.sampleRate);q.connect(g);g.connect(s.mu);q.start();this.band1=s.tune;s.tune=null;await new Promise(d=>{q.onended=d;setTimeout(d,sec*1000+600)});g.disconnect();return true;
    }catch{for(let i=0;i<14;i++)s.tone(900-i*40,{t:i*.16,d:.14,g:.05,to:1100-i*30,a:.12,bus:s.mu});await sleeping(2300);return false}
    finally{this.reversed=0;if(this.bandName)this.band(this.bandName)}
  }
}
