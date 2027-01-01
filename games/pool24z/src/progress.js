// Achievements: the list, the counters behind them, and the class that notices, pays once and shows a small card.
// The open ones are only for honor. The hidden ones pay a little money the first time. Everything is kept in the save for good.
import {ITEMS,KINDS} from './data.js';
import {EVENTS} from './chaos/config.js';
import {h,icon} from './dom.js';
import {openMaps,BACKROOMS} from './mapmenu.js';

// [id, name, how, {coins, secret, of: counter, goal}]
const A=(id,name,text,o={})=>({id,name,text,goal:1,coins:0,...o});
export const ACHIEVEMENTS=[
  A('first','First Match','Finish a match or a run in any mode.'),
  A('win','First Victory','Win a match against the computer.'),
  A('perfect','Perfect Break','Pot two or more balls with one break.'),
  A('bank','Bank Shot Master','Pot 10 balls off a cushion.',{of:'banks',goal:10}),
  A('spin','Spin Doctor','Pot 15 balls with a lot of spin.',{of:'spins',goal:15}),
  A('curve','Around the Corner','Pot a ball with the cue raised 30 degrees or more.'),
  A('keys','Keyboard Warrior','Play 50 shots with the keyboard alone.',{of:'keyshots',goal:50}),
  A('nomouse','No Mouse Needed','Win a match without touching the mouse or the screen.'),
  A('graduate','Graduate','Finish all lessons of the tutorial.'),
  A('allmodes','A Bit of Everything','Play Normal, Crazy, China Mode, Practice and the tutorial.',{goal:5}),
  A('crazywin','Read the Twist','Win a Crazy run.'),
  A('moon','Moon Walker','Win a match on the Moon Base or in the Lunar Club.'),
  A('poolrooms','Poolrooms Champion','Win a match in the Poolrooms, Level 37.'),
  A('exit','The Exit','Win a match on all seven Backrooms levels.',{goal:BACKROOMS.length}),
  A('globe','World Tour','Win a match on 10 different maps.',{goal:10}),
  A('final8','The Final 8-Ball','Pot the last 8 of a match in China Mode.'),
  A('maxchaos','Maximum Chaos','Win in China Mode with the chaos at 200 percent.'),
  A('seenall','Seen It All','See all 33 main events of China Mode. The remote does not count.',{goal:33}),
  A('collector','House Collection','Own 25 things from the shop.',{goal:25}),
  A('book30','Thirty Little Secrets','Find everything in the Secret Book.',{goal:30}),
  A('traffic','Traffic Violation','A car parked in the pool hall. Badly.',{secret:true,coins:50}),
  A('people','Too Many People','The room was full an hour ago.',{secret:true,coins:50}),
  A('tiger','The Tiger Incident','Somebody left the door open.',{secret:true,coins:50}),
  A('skeletons','Skeleton Party','They only came for the music.',{secret:true,coins:50}),
  A('mouth','The Giant Mouth','It had an opinion about your shot.',{secret:true,coins:50}),
  A('zerog','Zero Gravity','The balls left the table, politely.',{secret:true,coins:50}),
  A('midnight','Midnight Club','You played pool between midnight and one.',{secret:true,coins:50}),
  A('dj8','DJ 8-Ball','The small 8 on the home screen takes requests.',{secret:true,coins:50}),
  A('sleepy','Wake Up, DJ','Nobody touched anything, and the DJ fell asleep.',{secret:true,coins:50,of:'sleepy'}),
  A('signal','Signal Lost','You hit the sign of 24Z FM until it broke.',{secret:true,coins:50,of:'brokenradio'}),
  A('looking','Just Looking','Three minutes at the counter. You bought nothing.',{secret:true,coins:50,of:'elevator'}),
  A('noclip','Noclipped','The table fell through the floor of reality.',{secret:true,coins:100}),
  A('brainrot','Absolute Brainrot','Everything happened at once.',{secret:true,coins:100}),
  A('reality','Broken Reality','The world forgot how to draw itself.',{secret:true,coins:100}),
  A('silence','The Silence','For a moment there was no music at all.',{secret:true,coins:100}),
  A('devroom',"Developer's Room",'You knew the name of the person who lives here.',{secret:true,coins:100}),
  A('loading','Did You See That?','Something was wrong with the loading screen.',{secret:true,coins:100,of:'rareload'}),
  A('poolout','The College Poolout.','A very famous guest wanted the microphone.',{secret:true,coins:150}),
  A('concorde','Concorde Encounter','It flew over the table. Indoors.',{secret:true,coins:150}),
  A('exe','POOL24Z.exe','You started a file that does not exist.',{secret:true,coins:150}),
  A('dq','Sir, This Is a Dairy Queen','Three guests who should never meet have met.',{secret:true,coins:250}),
  A('shopmusic',"Wait... This Isn't the Shop Music.",'One visit in a hundred sounds different.',{secret:true,coins:250})
];
export const achievement=id=>ACHIEVEMENTS.find(a=>a.id===id);
const MODES5=['normal','crazy','china','practice','tutorial'];
// Everything that has a price and is yours
export const owned=d=>Object.keys(KINDS).reduce((n,k)=>n+d.owned[k].filter(id=>{const i=ITEMS[k].find(q=>q.id===id);return i&&i.price>0}).length,0);
export const mainSeen=m=>EVENTS.filter(e=>e.n&&m.seen[e.id]>0).length;
// How far somebody is: a number up to the goal
export function progressOf(a,save){
  const d=save.data,m=d.more;if(m.done[a.id])return a.goal;const v=a.of?m.n[a.of]||0:a.id==='allmodes'?MODES5.filter(k=>m.n['mode:'+k]).length:a.id==='exit'?BACKROOMS.filter(r=>m.wonIn.includes(r)).length:a.id==='globe'?m.wonIn.length:a.id==='seenall'?mainSeen(m):a.id==='collector'?owned(d):a.id==='book30'?save.found:0;return Math.min(v,a.goal);
}

export class Progress{
  constructor(app){this.app=app;this.queue=[];this.box=h('div',{id:'cups',role:'status','aria-live':'polite'});app.ui.root.append(this.box);this.at=0;app.watchers.push(dt=>this.step(dt))}
  get m(){return this.app.more}
  has(id){return !!this.m.done[id]}
  // Gives an achievement, once. quietly: no card, for things somebody did before there were achievements
  achieve(id,{quietly=false}={}){
    const a=achievement(id),s=this.app.save;if(!a||this.has(id))return false;this.m.done[id]=s.now();if(a.coins){s.data.coins+=a.coins;s.data.earned+=a.coins}s.write();if(!quietly){this.queue.push(a);this.app.secrets&&this.app.secrets.count()}return true;
  }
  count(key,n=1){const c=this.m.n;c[key]=Math.min(9e9,(c[key]||0)+n);let done=false;for(const a of ACHIEVEMENTS)if(a.of===key&&c[key]>=a.goal)done=this.achieve(a.id)||done;if(!done)this.app.save.write()}
  // Achievements that follow from what is in the save
  check(quietly=false){
    const s=this.app.save,d=s.data,o={quietly};if(d.stats.racks||d.stats.crazy||d.stats.china)this.achieve('first',o);if(d.stats.wins&&!(d.resume&&d.resume.match&&d.resume.match.next))this.achieve('win',o);if(d.lessonsPaid)this.achieve('graduate',o);if(this.m.open.exit)this.achieve('exit',o);
    for(const id of ['allmodes','globe','seenall','collector','book30']){const a=achievement(id);if(progressOf(a,s)>=a.goal)this.achieve(id,o)}
  }
  played(mode){this.count('mode:'+mode);this.check()}

  // ── what the table reports ──
  // After every shot of the player. o: {log, shot, facts, mode, film}
  shot(o){
    const a=this.app,f=o.facts,c=o.film?o.film.cmd:o.shot,pots=f.pots.filter(p=>p.ball>0).length,fair=!f.scratch&&o.mode!=='practice',alone=a.pointed===this.at;this.at=a.pointed;
    if(alone&&o.mode!=='practice')this.count('keyshots');if(new Date(a.save.now()).getHours()===0)this.achieve('midnight');if(!fair||!pots)return;
    const banks=f.pots.filter(p=>p.ball>0&&p.rails.length).length;if(banks)this.count('banks',banks);if(Math.hypot(c.side||0,c.up||0)>.2)this.count('spins',pots);if((c.tilt||0)>=Math.PI/6-.01)this.achieve('curve');
  }
  perfect(){this.achieve('perfect');this.app.radio.thump()}
  // A finished match or run. o: {mode, won, over (the whole match), keys: played without the mouse}
  match({mode,won=false,over=true,keys=false}){
    const a=this.app,room=a.room.id;this.achieve('first');if(!over)return;this.count('matches');if(!won)return;
    if(mode==='crazy'){this.achieve('crazywin');return}
    this.achieve('win');if(keys)this.achieve('nomouse');const fresh=openMaps(a.save,room);if(room==='level37')this.achieve('poolrooms');if(room==='moonbase'||room==='lunar')this.achieve('moon');if(fresh.includes('exit')){this.achieve('exit');setTimeout(()=>a.say('A door opened somewhere: the map The Exit is yours.','good',8),2500)}this.check();
  }

  // ── the card ──
  step(dt){
    if(this.left>0&&(this.left-=dt)<=0)this.box.replaceChildren();const s=this.app.stage;if(!this.queue.length||this.left>0||!this.app.ui.modal.hidden||s&&s.mine&&this.app.play.phase==='pull'||this.app.ui.cine&&this.app.ui.cine.open)return;
    const a=this.queue.shift();this.left=5;this.app.sound.play('secret');this.box.replaceChildren(h('div',{class:'cup'},icon('cup'),h('div',{},h('small',{},'Achievement'),h('b',{},a.name),a.secret?h('span',{},a.text):null),a.coins?h('em',{},'+$'+a.coins):null));
  }
}
