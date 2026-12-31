// The thirty secrets: their names, two hints, how each one works. And the class that notices them, writes them into the book at
// once and shows a small card as soon as there is time for it. A secret pays once; later the joke only plays again.
import {POCKETS,SIDE_OF,R} from './table.js';
import {h,icon} from './dom.js';
import {coins,button} from './ui.js';
import {Mini} from './minis.js';
import {parking,stamp,tickets,rope,sums,photo} from './gags.js';

export const GROUPS=[['Menu and locker',1,6],['Room hunts',7,18],['Shots and skill',19,25],['Arcade and replay',26,30]];
// [name, a quiet hint, a clear hint, exactly how, what happens]
export const SECRETS=[
  ['Night Shift','Something in the title is awake.','The moon in the logo likes to be tapped. Often.','Tap the moon in the title logo eight times.','The hall is open till yesterday, and the clock knows it.'],
  ['Check the Return','The table on the title screen has a little door.','Open the brass flap of the ball return. Then open it again.','Open the ball-return flap on the title table twice.','A very large coin finds a way.'],
  ['Employee Discount','The chalkboard in the lobby spells more than it says.','Five letters. Every player rubs it on the tip.','Type CHALK on the home screen, or tap the five letters on the chalkboard.','One cube of chalk, free. Plus a 400% chalk-handling fee.'],
  ['Perfectly Balanced','Some cues would like to stand up straight.','Turn a cue in the Locker until it stands, and hold it there.','In the Locker, turn any cue upright and hold it there for two seconds.','A tiny level says: perfect.'],
  ['Paint Emergency','Somebody in the Shop has a lot of work with colors.','Look at every cloth color without leaving the Shop.','Preview all six cloth colors in one visit to the Shop.','The paint roller surrenders.'],
  ['Too Early','One door in the menu is locked. Is anybody in there?','Inspect the padlock beside Multiplayer, three times.','Inspect the padlock beside Multiplayer three times.','Two tiny cues knock. A note says: “still buffering.”'],
  ['End of the Line','The streetcar at Bay Lights can hear you.','Ring the bell at Bay Lights just when the car is at the window.','In Bay Lights, ring the streetcar bell while the car passes the window.','The driver stops. This car goes to POCKET 6.'],
  ['Bridge Solo','The bridge knows a short tune.','Two towers. Left, right, and the first one again.','In Bay Lights, tap the bridge towers left, right, left.','Four notes in lights, all across the bay.'],
  ['Cold Start','Half a car can still have a whole engine.','In Garage 88, try the ignition key, then the thing that blows air.','In Garage 88, tap the ignition key of the coupe, then the fan.','The engine roars. The little fan did not expect that.'],
  ['One Previous Owner','A loose tire has a story.','Spin the tire beside the garage door. Keep spinning.','In Garage 88, spin the loose tire by the door three times.','8 miles, all sideways.'],
  ['Wrong Platform','The vending machine at the Last Train sells more than snacks.','Everybody saves this ball for last. Here it has two digits.','At the Last Train, press 0 and then 8 on the vending machine.','A very small train leaves from the can slot.'],
  ['Mind the Gap','Look at the time when it gets loud.','Tap the station clock while a train is passing.','At the Last Train, tap the station clock while a train is passing.','The next carriage is a pool hall. The game is close.'],
  ['Cleared for Takeoff','Pilots like lights, in the right order.','Hangar 08: left lights, right lights, then the plane.','In Hangar 08, switch on the left runway lights, then the right ones, then tap the parked plane.','A paper airplane pulls in its paper wheels.'],
  ['Crosswind','The wind in the hangar could use some help.','Give the windsock one whole turn.','In Hangar 08, spin the windsock through one full turn.','Mother windsock and all the little receipts.'],
  ['Floor Eight','The elevator in Shanghai stops where it should not.','Press the number of the black ball. Twice.','In Shanghai Midnight, press 8 twice on the elevator panel.','An impatient chalk cube has been waiting.'],
  ['River Trick','On the river everything is there twice.','Tap the ferry, and then its twin in the water.','In Shanghai Midnight, tap the ferry, then its reflection.','The reflection sails on and wins.'],
  ['Deep End','Somebody large glides past the Glass Reef now and then.','Touch the big window while the manta ray passes.','In Glass Reef, touch the observation window as the manta ray passes.','A perfect rack, made of bubbles. For a moment.'],
  ['Ground Control','Chalk floats well at the Lunar Club.','Tap the floating chalk when it touches the glass. Three times.','In the Lunar Club, tap the floating chalk each time it touches the glass, three times.','One small cube for a player, one very well chalked flagpole.'],
  ['Parking Brake','Sometimes the cue ball should stay right where it is.','Pot a ball with a stun shot, so that the cue ball stops dead.','Pot a ball and leave the cue ball within one ball radius of the place where it made contact.','Parked perfectly, between two tiny lines.'],
  ['Return Address','What goes out can come back.','Hit the cue ball low. Draw it back to where it started.','Hit a ball and draw the cue ball back to within one ball width of its starting place.','RETURN TO SENDER.'],
  ['Scenic Route','Why take the direct way?','Send the cue ball to all four cushions before it touches a ball.','Hit all four different cushions with the cue ball before it touches its first ball.','Estimated arrival: a week from Thursday.'],
  ['Triple Deposit','The ball return likes large payments.','Three balls in one shot. You may put them where you like in Practice.','Sink three different balls in one shot.','Ka-ching. Three tiny tickets.'],
  ['Closing Time','The last ball of the night can be nervous.','Let the last ball rattle between both jaws before it drops.','Sink the last ball on the table after it has touched both jaws of its pocket.','This pocket is closed now.'],
  ['Eight Squared','The 8 likes mathematics.','Practice, only the cue ball and the 8. Two cushions, then a corner.','In Practice, with only the 8 on the table, bank it off two cushions into a corner pocket.','The scoreboard has worked it out: 8 × 8 is 64.'],
  ['Photo Finish','Two balls, two pockets, one blink.','Sink two balls in different pockets at almost the same moment.','Sink two balls in different pockets within 0.15 seconds of each other.','The judges had to look at the photo.'],
  ['Round Trip','Some balls love to travel.','Crazy, Portal Pair: send one ball through twice with one shot.','In Crazy, send the same ball through the Portal Pair twice in one shot.','Two glowing stamps for one small passport.'],
  ['Rush Hour Commute','Not every ball has to walk.','Crazy, Rush Hour: let the toy train push a ball into a pocket.','In Crazy, let the toy train redirect a ball into a pocket.','Thank you for choosing public transportation.'],
  ['Spare Shoe','In China Mode somebody loses something.','Watch the replay of the giant ball. Stop while the shoe flies, and tap it.','Pause a China Mode replay while the shoe is in the air, and tap the shoe.','Left shoe • Grip 0 • Speed 99.'],
  ['Cat Scan','From above, the tiger leaves clues.','China Mode replay, camera Above. Stop while a paw is on the cushion and tap the print.','In a China Mode replay, use the camera Above, pause while a paw is on a cushion, and tap its pawprint.','Diagnosis: a very large scratching post.'],
  ['The Other Side','The giant ball is very shiny. What does it see?','Replay of the giant ball, camera Low. Stop just before it lands and look into it.','In the replay of the giant ball, stop just before it lands, choose the camera Low, and tap the reflection.','Somebody very small is watching you play.']
].map(([name,hint,clear,how,pay],i)=>({id:i+1,name,hint,clear,how,pay}));

// ── what counts as a skill secret ──
const side=k=>SIDE_OF[k],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Looks only at what the physics wrote down. o: {log, facts, mode, film, sim (after the shot)}. Gives back [{id, …where and what}].
export function skills({log,facts:f,mode,film,sim}){
  const out=[],s=film.start,start=[s.x[0],s.z[0]],end=sim.on(0)?[sim.x[0],sim.z[0]]:null,D=2*R;
  if(mode==='crazy'){
    const trips={},pushed=new Set();for(const e of log){if(e.type==='portal'){trips[e.a]=(trips[e.a]||0)+1;if(trips[e.a]===2)out.push({id:26,ball:e.a})}else if(e.type==='train'&&e.a>0)pushed.add(e.a);else if(e.type==='pot'&&pushed.has(e.a)&&!out.some(q=>q.id===27))out.push({id:27,ball:e.a})}return out.filter((q,i)=>out.findIndex(p=>p.id===q.id)===i);
  }
  const angle=film.cmd.angle;
  if(end&&f.pots.length&&f.spot&&far(end,f.spot)<=R)out.push({id:19,x:end[0],z:end[1],angle});
  // a real draw shot: it rolled away, touched a ball and no cushion, and came back
  if(end&&f.spot&&far(start,f.spot)>2*D&&far(end,start)<=D&&!f.cueRails)out.push({id:20,x:end[0],z:end[1],angle});
  if(f.first&&new Set(f.cueRailsBefore.map(side)).size===4)out.push({id:21,route:[start,...log.filter(e=>e.type==='rail'&&e.a===0&&e.t<f.firstT).map(e=>[e.x,e.z]),f.spot]});
  const balls=[...new Set(f.pots.map(p=>p.ball))];if(balls.length>=3)out.push({id:22,balls:balls.slice(0,3)});
  const last=f.pots[f.pots.length-1];if(last&&!Array.from({length:15},(_,i)=>i+1).some(i=>sim.on(i))){
    const p=POCKETS[last.pocket],l=log.filter(e=>e.type==='jaw'&&e.a===last.ball&&e.b===last.pocket&&e.t<=last.t).map(e=>(e.x-p.x)*-p.az+(e.z-p.z)*p.ax);if(l.some(v=>v>0)&&l.some(v=>v<0))out.push({id:23,pocket:last.pocket});
  }
  if(mode==='practice'&&s.on(8)&&!Array.from({length:15},(_,i)=>i+1).some(i=>i!==8&&s.on(i))){const p=f.pots.find(q=>q.ball===8);if(p&&!POCKETS[p.pocket].side&&new Set(p.rails.map(side)).size>=2)out.push({id:24})}
  let best=null;for(const a of f.pots)for(const b of f.pots)if(a!==b&&a.pocket!==b.pocket&&b.t>=a.t&&b.t-a.t<=.15&&(!best||b.t-a.t<best.dt))best={id:25,dt:b.t-a.t,t:a.t,a,b};if(best)out.push(best);return out;
}

const MARKS={10:['Ten secrets','You have earned a brass badge. It shines on your home screen.'],20:['Twenty secrets','The midnight scoreboard is yours.'],30:['All thirty','The cue After Hours is in your Locker, with all thirty symbols around its wrap.']};
export class Secrets{
  constructor(app){this.app=app;this.queue=[];this.gags=[];this.card=null;app.over=this;app.shotDone=o=>this.shot(o);app.watchers.push(dt=>this.step(dt))}
  // wait: seconds until the joke itself is over. gag: something on the table that belongs to it. data: for the small picture.
  found(id,{wait=0,data=null,gag=null}={}){
    if(this.queue.some(q=>q.id===id)||this.card&&this.card.id===id)return;const r=this.app.save.secret(id);this.queue.push({id,r,wait,data,gag});if(r&&r.mark)this.queue.push({mark:r.mark,wait:0});this.count();
  }
  // Numbers that are on the screen right now
  count(){const u=this.app.ui,s=this.app.save;for(const e of u.root.querySelectorAll('header .coins b,.corner .coins b'))if(!e.closest('.price'))e.textContent=s.data.coins.toLocaleString('en-US');const m=u.screen.querySelector('[data-id="secrets"] em');if(m)m.textContent=s.found+'/30';const c=u.screen.querySelector('.corner'),b=c&&!c.querySelector('.badge')&&u.badge();if(b)c.append(b)}
  // No party while balls roll in a match, during a show, or behind a question
  get busy(){const a=this.app,s=a.stage;return !a.ui.modal.hidden||!!s&&(s.id==='normal'&&['pull','show','stroke','roll'].includes(a.play.phase)||s.step==='show'&&s.showing&&!s.reel||!!(s.reel&&s.reel.inside))}
  step(dt){
    for(const g of this.gags.slice()){g.t+=dt;if(g.step)g.step(this.app,g);if(g.t>=g.len){this.gags.splice(this.gags.indexOf(g),1);if(g.end)g.end(this.app)}}
    const q=this.queue[0];if(q)q.wait-=dt;const c=this.card;if(c){if(this.app.ui.modal.hidden)c.left-=dt;const seen=c.most-c.left>2.6;if(c.left<=0||seen&&(q||this.app.play.phase==='pull'))this.hide();return}
    if(q&&q.wait<=0&&!this.busy){this.queue.shift();if(q.mark)this.party(q.mark);else this.show(q)}
  }
  start(g){g.t=0;this.gags.push(g);if(g.begin)g.begin(this.app)}
  clear(){for(const g of this.gags)if(g.end)g.end(this.app);this.gags=[]}
  put(id,el,most){this.hide();this.app.ui.root.classList.add('party');const box=h('div',{class:'secret',role:'status',onclick:e=>{if(!e.target.closest('button'))this.hide()}},el,h('button',{type:'button',class:'round small','aria-label':'Close',onclick:()=>this.hide()},icon('x')));this.app.ui.root.append(box);this.card={id,box,left:most,most};this.app.ui.place()}
  hide(){if(this.card){this.card.box.remove();this.card=null;this.app.ui.root.classList.remove('party');this.app.ui.place()}}
  show({id,r,data,gag}){
    const s=SECRETS[id-1],a=this.app,m=new Mini(id,{data,calm:!a.data.settings.motion});if(gag)this.start(gag);a.sound.play(r?'secret':'good');
    this.put(id,[m.el,h('div',{class:'tx'},h('p',{class:'over'},r?`Secret ${id} found`:`Secret ${id}, again`),h('h3',{},s.name),h('p',{},s.pay)),h('div',{class:'got'},r?[coins('+'+r.coins),h('span',{},`${r.n} of 30`)]:h('span',{},'In your book'))],r?7.5:5);m.play();
  }
  party(n){
    const a=this.app,[t,text]=MARKS[n];a.sound.play('mark');
    this.put(0,[h('div',{class:'medal m'+n},h('b',{},n)),h('div',{class:'tx'},h('p',{class:'over'},'The Secret Book'),h('h3',{},t),h('p',{},text)),n===20?button('Use it',e=>{a.save.set('board','midnight');a.changed('board');a.sound.play('click');e.currentTarget.replaceWith(h('span',{class:'ok'},icon('check'),'In use'))}):null],10);
  }
  // Called for every picture, before it is drawn
  paint(v,dt,scene){
    if(!this.gags.length||this.app.stage.reel||this.app.stage.showing)return;for(const g of this.gags)if(g.flats)g.flats(v,g.t);const was=scene.solid;scene.solid=q=>{if(was)was(q);for(const g of this.gags)if(g.solid)g.solid(q,g.t)};
  }
  // Every finished shot of the player comes through here, from Normal, Crazy and Practice
  shot(o){
    const a=this.app;for(const q of skills(o)){
      const {id}=q;let data=q,gag=null;
      if(id===19)gag=parking(q,o.sim);else if(id===20)gag=stamp(q,o.sim);else if(id===22)gag=tickets();else if(id===23)gag=rope(q.pocket);else if(id===24)gag=sums();
      else if(id===25){a.sound.play('camera');data={...q,photo:photo(a.view,o.film,q)}}
      else if(id===26)gag={len:3,step(x,g){for(const [i,t] of [[1,1.2],[2,2.2]])if(g.t>t&&!(g.n>=i)){g.n=i;x.sound.play('stamp')}}};
      else if(id===27)gag={len:1.2,begin:x=>x.sound.play('chime'),end:x=>x.sound.voice(13,{bus:x.sound.fx,say:`Station voice: “Thank you, ball ${q.ball}, for choosing public transportation.”`})};
      // letters on the cloth wait until the camera has turned to the next shot
      this.found(id,{data,gag,wait:id===19||id===20?1:0});
    }
  }
}
