// The program around the table: start, picture loop, menus, changing rooms and modes. One "stage" is active at a time:
// the title, the shop, a room visit or a mode. A stage has update(dt), goal(), speed(), scene(dt) and handles the hands.
import {ITEMS,PAY,MODES,RIVALS,START} from './data.js';
import {View} from './view.js';
import {Camera} from './cameras.js';
import {Bits} from './bits.js';
import {Save} from './save.js';
import {Sound} from './sound.js';
import {UI,button,fmt as money} from './ui.js';
import {Hands} from './input.js';
import {Play} from './play.js';
import {Title} from './title.js';
import {Normal} from './normal.js';
import {Secrets} from './secrets.js';
import {part,bytes} from './parts.js';
import {h,logo} from './dom.js';
import {Keys} from './keys.js';
import {Decor,frameOf} from './gear.js';
import {Radio} from './radio.js';
import {RadioView} from './radioui.js';
import {Progress} from './progress.js';
import {Menus} from './menus.js';
import * as bay from './rooms/bay.js';

export class App{
  constructor(canvas,root,o={}){
    this.canvas=canvas;this.o=o;this.pointed=0;let store=null;try{store=window.localStorage}catch{}
    this.save=new Save(store);this.sound=new Sound(this.save.data.settings,()=>this.more.audio);this.ui=new UI(this,root);this.sound.oncaption=t=>this.ui.caption(t);this.save.onblocked=()=>this.ui.say('This browser stopped saving. Your progress lasts until you close the page. Settings can copy it.','foul',8);
    this.cam=new Camera();this.bits=new Bits();this.stage=null;this.hearer=null;this.paused=false;this.slow=[];this.watchers=[];
    this.keys=new Keys(()=>this.more.controls,()=>this.save.write());
  }
  // Everything that came with the Massive Chaos Update lies together in the save
  get more(){return this.save.data.more}
  get data(){return this.save.data}
  get gear(){return this.save.data.gear}

  async boot(){
    this.radio=new Radio(this);this.ui.fm=new RadioView(this.ui,this.radio);this.sound.onunlock=()=>this.radio.unlock();this.ui.cinema('Chalking the cues');this.ui.loading('The font on the signs',.06);try{await Promise.race([document.fonts.load('40px Pool24','8'),new Promise(r=>setTimeout(r,2500))])}catch{}
    this.ui.loading('The graphics',.18);await new Promise(r=>setTimeout(r,0));try{this.view=new View(this.canvas)}catch(e){this.noPicture(e);return false}
    this.decor=this.view.decor=new Decor(this);if(this.save.from==='new'&&matchMedia('(prefers-reduced-motion:reduce)').matches)this.data.settings.motion=false;
    this.view.gpu.onlost=()=>{this.ui.loading('The graphics card needs a moment',.5);this.lostT=setTimeout(()=>this.noPicture(new Error('context-lost')),9000)};const back=this.view.gpu.onback;this.view.gpu.onback=()=>{clearTimeout(this.lostT);back&&back();this.ui.loaded()};
    this.play=new Play(this);this.hands=new Hands(this,this.canvas);this.secrets=new Secrets(this);this.progress=new Progress(this);this.menus=new Menus(this);const shot=this.shotDone;this.shotDone=q=>{shot(q);this.progress.shot(q)};this.progress.check(true);this.pickQuality();this.settings();this.ui.loading('Your save and your things',.42);
    addEventListener('resize',()=>this.layout());document.addEventListener('fullscreenchange',()=>this.layout());document.addEventListener('visibilitychange',()=>this.hidden(document.hidden));
    addEventListener('storage',e=>{if(e.key&&e.key.startsWith('pool24z.save'))this.save.refresh()});addEventListener('pointerdown',()=>this.sound.unlock(),true);
    this.ui.loading('The room: '+(ITEMS.rooms.find(r=>r.id===this.gear.room)||{}).name,.55);await new Promise(r=>setTimeout(r,0));await this.dress(this.gear);this.layout();this.ui.loading('Ready',1);
    this.last=performance.now();this.loop=t=>{this.frame(t);if(!this.stop)requestAnimationFrame(this.loop)};requestAnimationFrame(this.loop);
    if(!this.data.welcomed)this.welcome();else{this.home();this.daily()}this.ui.loaded();setTimeout(()=>this.view.gpu.lost||this.view.early(),1500);return true;
  }
  noPicture(e){
    this.stop=true;this.ui.loaded();const lost=e&&e.message==='context-lost';this.ui.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(72)}),h('h2',{},'No 3D picture'),h('p',{},lost?'The graphics card stopped answering. Your save is safe.':'pool24z needs WebGL 2, and this browser does not offer it right now.'),h('ul',{class:'small'},['Update the browser, then try again.','In the browser settings, switch on “graphics acceleration” and restart the browser.','Close other tabs with games or videos.'].map(t=>h('li',{},t))),h('div',{class:'row end'},button('Try again',()=>location.reload(),{class:'main'}))));
  }

  // ── the picture loop ──
  frame(now){
    const raw=now-this.last;this.last=now;if(document.hidden||this.asleep)return;const dt=Math.min(.1,Math.max(0,raw/1000)),s=this.stage,v=this.view;if(!s||v.gpu.lost)return;this.measure(raw);
    this.advance(dt);
  }
  // One picture. Tests call this directly with their own time.
  advance(dt){
    const s=this.stage,v=this.view,c=this.cam;if(!this.paused){v.time+=dt;s.update(dt);this.bits.step(dt);this.decor.step(dt);if(this.room&&this.room.live)this.room.live(dt,this.room.s,this);for(const w of this.watchers)w(dt)}
    const g=(s.reel&&s.reel.goal?s.reel:s).goal();if(g)c.go(g,(s.reel&&s.reel.speed?s.reel:s).speed());if(!this.paused||!c.now)c.step(dt);
    v.flats.clear();v.sprites.n=0;const box=v.look().walls,o=c.out(box);v.camera(o);const e=this.sound.ear,yaw=c.now.yaw;e[0]=Math.cos(yaw);e[1]=-Math.sin(yaw);
    const scene=s.scene(dt),bare=s.reel||s.showing;this.decor.paint(v,scene);if(this.over)this.over.paint(v,dt,scene);this.bits.paint(v.sprites);v.draw(scene,scene.frame||null);if(s.after)s.after(v,scene);
    if(s.labels&&scene.sim&&!bare)s.labels(scene.sim,scene.at);if(s.hud&&!bare&&(!this.ui.hud.inert||this.ui.hud.hidden))this.ui.play(s.hud());
    if(!bare||this.paused)this.sound.rolling(this.play.phase==='roll'&&!this.paused?this.play.sim:null);this.sound.pump();this.radio.aiming(!this.paused&&!!s.mine&&(this.play.phase==='aim'||this.play.phase==='pull')&&s.began>1);if(!this.paused)this.sound.life(dt,this.play.phase==='roll'||this.play.phase==='pull');
  }
  // How long do pictures take? Auto makes them smaller step by step until they are smooth, in big steps if they are very slow. When there
  // is time to spare it carefully goes back up, and waits longer each time that was too much.
  measure(ms){
    if(ms>1200){this.slow.length=0;return}const l=this.slow;l.push(ms);if(l.length<90&&!(l.length>13&&l.reduce((a,b)=>a+b)>3500))return;const a=l.slice().sort((x,y)=>x-y),mid=a[l.length>>1],high=a[Math.floor(l.length*.9)];this.pace=mid;l.length=0;if(this.data.settings.quality!=='auto')return;
    const v=this.view,now=v.soften||1,far=mid>60;
    if(mid>30||high>46){
      this.calm=0;if(this.tried){this.tried=false;this.patience=Math.min(16,this.patience*2)}
      if(v.level!=='low'&&(far||now<=.7)){v.soften=1;v.quality(v.level==='high'&&!far?'mid':'low')}else if(now>.5)v.soften=far&&now>.65?.65:Math.max(.5,now-(far?.15:.12));else return;this.layout();
    }else if(mid>17.6||high>21)this.calm=0;else if(now<1&&++this.calm>=7*this.patience){this.calm=0;this.tried=true;v.soften=Math.min(1,now+.09);this.layout()}
  }
  pickQuality(){
    const q=this.data.settings.quality,v=this.view;v.soften=this.patience=1;this.calm=0;this.tried=false;if(q!=='auto'){v.quality(q);return}let n='';try{n=v.gpu.name()}catch{}const cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||8,cros=/CrOS|Android/.test(navigator.userAgent),weak=/SwiftShader|llvmpipe|Mali|Adreno|PowerVR|Intel.*(HD|UHD)|Celeron|Pentium/i.test(n);
    v.quality(cros&&(weak||mem<=4)||/SwiftShader|llvmpipe/i.test(n)||mem<=4&&cores<=4?'low':weak||cros?'mid':/RTX|RX [5-9]|GTX 1[06-9]|Apple M|Arc/i.test(n)?'high':'mid');
  }
  layout(){
    if(!this.view)return;const w=innerWidth,h=innerHeight;this.view.resize(w,h,devicePixelRatio||1);this.cam.size(w,h,this.stage&&this.stage.area?this.stage.area():this.ui.area());this.stage&&this.stage.resize&&this.stage.resize();this.ui.place();
  }
  settings(){const s=this.data.settings,c=document.documentElement.classList;this.cam.motion=s.motion;this.cam.shakes=s.shake;this.sound.s=s;this.sound.levels();this.radio.levels();c.toggle('marks',this.more.access.marks);c.toggle('bigtext',this.more.access.big);c.toggle('still',!s.motion);c.toggle('midnight',s.board==='midnight'&&this.save.found>=20)}
  changed(k){if(k==='all'){this.settings();this.pickQuality();this.dress(this.gear);this.home();return}if(k==='quality'){this.pickQuality();this.layout()}this.settings()}
  hidden(on){this.sound.sleep(on);this.radio.sleep(on);this.last=performance.now();this.slow.length=0;if(on&&this.stage&&this.stage.hud&&!this.ui.open&&this.stage.pauseInfo)this.pause()}
  fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>this.ui.say('This browser does not allow full screen here.'))}

  // ── room, balls, cloth ──
  // gear: {balls, cue, cloth, room}. Rooms that are not here yet are loaded, with a way out if that fails.
  async dress(gear,{quiet=false,thin=false}={}){
    const v=this.view,cloth=ITEMS.cloth.find(c=>c.id===gear.cloth)||ITEMS.cloth[0];if(this.worn?.balls!==gear.balls)v.setBalls(gear.balls);if(this.worn?.cloth!==gear.cloth)v.setCloth(cloth.color);this.decor.wear(gear);v.setFrame(frameOf(gear));const before=this.worn?.room;this.worn={...gear,room:before};
    if(before!==gear.room){const want=this.wanted=gear.room,m=await this.fetchRoom(want,quiet,thin);if(!m||this.wanted!==want)return false;this.room=m.room;m.room.ready&&m.room.ready(this);m.room.s=m.room.state?m.room.state():{};const l=m.light;v.setRoom(m.room,l?{room:bytes(l.room),top:bytes(l.top),table:bytes(l.table)}:{});this.worn.room=want;this.ui.caps.replaceChildren();this.sound.ambience(m.room);if(this.radio.bandName&&this.radio.bandName!=='show')this.radio.band(this.radio.bandName);this.radio.under(!!m.room.under);this.stage&&this.stage.moved&&this.stage.moved()}
    else if(this.worn.cloth!==this.photographed||v.fresh)v.capture();v.fresh=false;this.photographed=gear.cloth;return true;
  }
  async fetchRoom(id,quiet,thin){if(id==='bay')return bay;const i=ITEMS.rooms.find(r=>r.id===id);if(i&&i.part){const m=await this.fetchPart('maps/'+i.part,'Opening '+i.name,quiet,thin),room=m&&m.rooms[id];return room?{room,light:null}:null}return this.fetchPart('rooms/'+id,'Opening '+(ITEMS.rooms.find(r=>r.id===id)||{}).name,quiet,thin)}
  // Loads a part of the game. Asks what to do if it fails, instead of hanging.
  async fetchPart(name,text,quiet=false,thin=false){
    let k=.12,t;for(let turn=0;;turn++){
      if(!quiet){this.ui.loading(text,k,thin);t=setInterval(()=>{k+=(.92-k)*.12;this.ui.loading(text,k,thin)},90)}
      try{const m=await part(name,turn);clearInterval(t);if(!quiet)this.ui.loaded();return m}catch(e){clearInterval(t);this.ui.loaded();if(!await this.ui.ask({title:'That did not load',text:'Something is missing: the connection may be gone. Your save is safe.',buttons:[['Try again',true,'main'],['Go back',false]]}))return null}
    }
  }

  // ── where to ──
  // make: a stage, or a function that makes one. The old stage tidies up first. Otherwise it would switch off what the new one has just set.
  enter(make){if(this.stage&&this.stage.leave)this.stage.leave();this.secrets.clear();this.stage=null;this.stage=typeof make==='function'?make():make;this.paused=false;this.layout()}
  welcome(){this.radio.go('menu');this.enter(()=>new Title(this));this.ui.hideHud();const go=()=>{this.data.welcomed=true;this.more.login.day=this.save.day();this.more.login.n=1;if(!this.more.welcome){this.more.welcome=true;this.save.gift('welcome',START.gift)}this.save.write()};this.ui.welcome({learn:()=>{go();this.start('tutorial')},play:()=>{go();this.start('normal',{rival:'rookie',best:1})}})}
  home(){
    this.sound.quiet(false);this.radio.go('menu');if(!(this.stage instanceof Title))this.enter(()=>new Title(this));this.ui.hideHud();this.dress(this.gear);const d=this.data,r=d.resume,l=d.last;let again=null;
    if(r){const n=MODES.find(m=>m.id===r.mode)?.name;again={text:'Continue',note:r.match?`${n} vs ${(RIVALS.find(x=>x.id===r.match.rival)||{}).name}`:n,act:()=>this.resume()}}else if(l){const m=l.mode==='breaks'?{name:'The Break Show'}:MODES.find(x=>x.id===l.mode);if(m)again={text:'Again',note:m.name+(l.rival?` vs ${RIVALS.find(x=>x.id===l.rival)?.name}`:''),act:()=>this.start(l.mode,l)}}
    this.ui.home({again,lobby:this.stage.lobby(),logo:e=>this.stage.moon(e),play:()=>this.modes(),maps:()=>this.leaveTo('maps'),cups:()=>this.menus.cups({back:()=>this.home()}),credits:()=>this.menus.credits({back:()=>this.home()}),fm:()=>this.ui.fm.open(),dj8:e=>this.dj8(e),locker:()=>this.leaveTo('locker'),shop:()=>this.leaveTo('shop'),challenges:()=>this.ui.challenges({back:()=>this.home(),shop:()=>this.leaveTo('shop')}),secrets:()=>this.leaveTo('secrets'),settings:()=>this.ui.settings({back:()=>this.home()})});this.stage.point('play');
  }
  point(id){this.stage&&this.stage.point&&this.stage.point(id)}
  modes(){this.ui.modes({back:()=>this.home(),lock:e=>this.stage.lock&&this.stage.lock(e),pick:id=>id==='normal'||id==='china'?this.setup(id):this.start(id)})}
  setup(id='normal'){const l=this.data.last&&this.data.last.rival?this.data.last:{},c=id==='china';this.ui.setup({name:c?'China Mode':'Normal',rival:l.rival||'regular',best:l.best||1,bonus:PAY[id].win,back:()=>this.modes(),start:(rival,best)=>this.start(id,{rival,best}),chaos:c?this.more.chaos:null,breaks:c?()=>this.start('breaks'):null})}
  async leaveTo(where){
    if(where==='home'){this.home();return}if(!(this.stage instanceof Title)&&this.stage)this.home();
    if(where==='maps'){const {Maps}=await import('./mapmenu.js');this.radio.go('shop');this.enter(()=>new Maps(this));this.stage.open()}else if(where==='shop'||where==='locker'){const {Shop}=await import('./shop.js');this.radio.go('shop');this.enter(()=>new Shop(this,where));this.stage.open()}else if(where==='secrets'){const {Book}=await import('./book.js');new Book(this).open()}
  }
  async start(mode,o={}){
    const r=this.data.resume,nameOf=id=>id==='breaks'?'The Break Show':(MODES.find(m=>m.id===id)||{}).name;if(r&&!o.resume&&!o.force){const n=nameOf(r.mode);const ok=await this.ui.ask({title:'You have a game waiting',text:`A game of ${n} is still open. If you start something new, it is gone.`,buttons:[['Start new',true,'main'],['Continue the old one',null],['Cancel',false]],escape:false});if(ok===null){this.resume();return}if(!ok)return}
    if(!o.resume){this.data.resume=null}const name=nameOf(mode);let m=null;
    this.ui.cineHold=true;try{this.ui.cinema(name);this.ui.loading('The room: '+(ITEMS.rooms.find(r=>r.id===this.gear.room)||{}).name,.1);await this.dress(this.gear);this.ui.close();this.bits.clear();this.ui.loading(name,.55);m=await this.modeOf(mode);if(m&&m.prepare)await m.prepare(this);this.ui.loading(name,.95)}finally{this.ui.cineHold=false}
    if(!m){this.ui.loaded();this.home();return}
    try{this.enter(()=>new m(this,o));if(this.stage.ready)this.stage.ready()}
    catch(e){if(!o.resume)throw e;console.warn('pool24z: the stored game could not be opened',e);this.data.resume=null;this.save.write();this.stage=null;this.home();this.say('That game could not be opened again. Everything else is safe.','foul',7);return}
    this.ui.hud.inert=false;this.layout();this.radio.go(mode);this.ui.loaded();this.progress.played(mode);
  }
  async modeOf(mode){if(mode==='normal')return Normal;if(mode==='crazy')return (await import('./crazy.js')).Crazy;if(mode==='practice')return (await import('./practice.js')).Practice;if(mode==='tutorial')return (await import('./lessons.js')).Lessons;if(mode==='china'){const m=await this.fetchPart('chaos/mayhem','Inviting everybody');return m&&m.Mayhem}if(mode==='breaks'){const m=await this.fetchPart('show/china','Waking up the tiger');return m&&m.China}return null}
  resume(){const r=this.data.resume;if(!r){this.home();return}this.start(r.mode,{...r,resume:r})}

  // ── pause ──
  // then: 'settings' or 'keys' opens that at once
  pause(then=''){
    const s=this.stage;if(!s||!s.pauseInfo||this.paused||s.done)return;if(s.reel)s.closeReel();s.drop&&s.drop();const i=s.pauseInfo();this.paused=true;this.sound.play('back');
    const resume=()=>{this.paused=false;this.ui.close();this.last=performance.now();s.resumed&&s.resumed()},sure=async(text)=>!i.confirm||await this.ui.ask({title:'Start again?',text:i.confirm,buttons:[[text,true,'main'],['Keep playing',false]]});
    const show=this.pauseShow=()=>this.ui.pause({text:i.text,resume,extra:(i.extra||[]).map(([t,f,c])=>[t,()=>f({resume,back:show}),c]),settings:()=>this.ui.settings({back:show}),restartText:i.restart,restart:i.restart?async()=>{if(await sure('Restart')){this.paused=false;this.ui.close();s.restart()}}:null,exit:async()=>{if(!i.leave||await this.ui.ask({title:'Leave this run?',text:i.leave,buttons:[['Leave',true,'main'],['Keep playing',false]]})){this.paused=false;s.quit&&s.quit();this.home()}}});show();if(then==='settings')this.ui.settings({back:show});else if(then==='keys')this.ui.controls();
  }

  // Buttons at the edge of the screen: the running stage decides
  act(name,v){const s=this.stage;s&&s.act&&s.act(name,v)}

  // ── achievements ──
  achieve(id){return this.progress?this.progress.achieve(id):false}
  count(key,n=1){if(this.progress)this.progress.count(key,n)}
  // The loading screen showed something rare. It may come before everything else is ready.
  rareLoad(kind){const go=()=>{if(!this.progress){setTimeout(go,400);return}this.count('rareload');if(kind==='exe')this.achieve('exe')};go()}
  // The first visit of a day
  daily(){const n=this.save.login();if(!n)return;this.secrets.count();this.say(`Good to see you. $${n} for coming by today.`,'good',6);this.sound.play('coin')}
  // The small 8-ball on the home screen: eight hits open the radio
  dj8(e){const b=e.currentTarget;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');this.sound.play('tap');const t=performance.now();this.djs=t-(this.djT||0)>4000?1:this.djs+1;this.djT=t;if(this.djs>=8){this.djs=0;this.ui.fm.open();this.ui.fm.note('You are on the air.','DJ 8-Ball');this.achieve('dj8')}}

  // ── what modes report ──
  say(text,tone,t){this.ui.say(text,tone,t)}
  found(id,o={}){this.secrets&&this.secrets.found(id,o)}
  typed(k){return !!(this.stage&&this.stage.typed&&this.stage.typed(k))}
  needPocket(){this.stage.needPocket&&this.stage.needPocket()}
  mayShoot(){const s=this.stage;return !(s&&s.mayShoot&&s.mayShoot()===false)}
  struck(c){this.sound.play('none');this.cam.hit(c.power>.8?.35:0);const s=this.play.sim;this.bits.chalk(s.x[0]-Math.cos(c.angle)*.03,.03,s.z[0]-Math.sin(c.angle)*.03,Math.round(3+c.power*7),.3+c.power*.6)}
  heard(e,s){this.sound.hear(e);this.decor.event(e,s);if(e.type==='hit'&&e.v>4.2)this.cam.hit(.5);this.hearer&&this.hearer.event&&this.hearer.event(e,s)}
  track(on,n,key){for(const q of this.save.track(on,n,key)){this.sound.play('coin');this.ui.say(`Challenge done: ${q.text}. Collect $${q.coins} on the Challenges page.`,'good',5)}}
  pinText(){const p=this.data.pin;if(!p)return '';const [k,id]=p.split(':'),i=ITEMS[k].find(x=>x.id===id);if(!i)return '';const fmt=n=>'$'+money(n);return this.data.coins>=i.price?`Enough for ${i.name}.`:`${fmt(i.price-this.data.coins)} more for ${i.name}.`}

  // Leaves a table that is being played, after a question if something would be lost
  async go(where){
    const s=this.stage;if(s&&s.pauseInfo&&!s.done){if(!this.paused)this.pause();if(!this.paused)return;const i=s.pauseInfo();if(!await this.ui.ask({title:'Leave the table?',text:i.leave||(this.data.resume?'This game is saved. Continue brings you back to it.':'This table will be cleared.'),buttons:[['Leave',true,'main'],['Keep playing',false]]}))return;this.paused=false;s.quit&&s.quit()}this.leaveTo(where);
  }

  // ── keys that work everywhere ──
  everywhere(id){
    const playing=!!(this.stage&&this.stage.pauseInfo&&!this.stage.done),open=!this.ui.screen.hidden;
    if(id==='full')this.fullscreen();else if(id==='muteAll'){const s=!this.data.settings.muted;this.save.set('muted',s);this.settings();this.ui.say(s?'All sound off':'Sound on','',1.5)}
    else if(id==='mute'){const a=this.more.audio;a.muteMusic=!a.muteMusic;this.save.write();this.settings();this.ui.say(a.muteMusic?'Music off':'Music on','',1.5)}
    else if(id==='help'){if(playing&&!this.paused)this.pause('keys');else this.ui.controls()}
    else if(id==='settings'){if(playing){if(!this.paused)this.pause('settings')}else if(this.ui.name==='home'||!open)this.ui.settings({back:()=>this.home()})}
    else if(id==='shop'){if(this.ui.name!=='shop')this.go('shop')}else if(id==='maps'){if(this.ui.name!=='maps')this.go('maps')}
    else if(this.radio){if(id==='track')this.radio.next(true);else if(id==='music')this.radio.toggle()}
  }
  key(e,k,typing,say=k){
    if(typing&&k!=='Escape')return false;if(this.stop)return false;if(this.ui.key(e))return true;if(this.typed(k))return true;
    if(!this.ui.modal.hidden)return false;const a=this.keys.find(say,['all']);if(a){if(!e.repeat)this.everywhere(a.id);return true}
    if(!this.ui.screen.hidden)return false;return !!(this.stage&&this.stage.key&&this.stage.key(e,k,say));
  }
}
