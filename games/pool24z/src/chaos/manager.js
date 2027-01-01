// The ChaosEventManager: decides which event happens when, keeps events apart that do not fit together, and makes sure that every event
// tidies up after itself, whatever happens. It knows nothing about pictures or sounds, so it can be tested without a browser.
//   host: {level(), quality(), room, people(), horror(), on(), make(def, how) → {step, draw, end …}, started(run), ended(run), broke(def, error)}
import {EVENTS,RATE,BACK,event} from './config.js';
import {random,clamp} from '../math.js';

const inMap=(e,room)=>!e.maps||e.maps.includes(room)||(e.maps.includes('BACK')&&BACK.includes(room));
const step=(list,v)=>{let a=list[0];for(const b of list){if(v<=b[0]+1e-9)return v<=a[0]?a[1]:b[1];a=b}return a[1]};

export class ChaosEventManager{
  constructor(host,{seed=1,events=EVENTS}={}){this.host=host;this.events=events;this.rnd=random(seed);this.active=[];this.rest={};this.count={};this.stage=1;this.clock=0;this.next=RATE.first;this.plan=[];this.total=0}

  // ── how wild is it right now? ──
  get level(){return clamp(this.host.level(),0,2)}
  // At low intensity the later stages never come
  get top(){const l=this.level;return l<=0?0:l<.5?2:l<1?3:5}
  // down: balls that are gone. eight: is somebody on the 8?
  progress({down=0,shots=0,eight=false}){const l=this.level,k=down+shots*.25+(l>1?2*(l-1):0);this.stage=Math.min(Math.max(1,this.top),eight?5:k>=8.5?4:k>=4.5?3:k>=1.5?2:1);return this.stage}
  get most(){return step(RATE.most,this.level)}
  get work(){return RATE.work[this.host.quality()]??7}
  get busy(){return this.active.length}
  get used(){return this.active.reduce((s,a)=>s+a.def.cost,0)}
  has(id){return this.active.some(a=>a.def.id===id)}
  get(id){return this.active.find(a=>a.def.id===id)}

  // ── what may happen ──
  // why not, or '' if it may. forced: somebody asked for it, so luck, rest and stage do not count, but what does not fit together still does
  refuse(def,{forced=false}={}){
    if(!def)return 'unknown';if(!this.host.on()&&!forced)return 'off';if(!inMap(def,this.host.room))return 'map';if(this.has(def.id))return 'running';
    if(def.people&&!this.host.people())return 'people';if(def.horror&&!this.host.horror())return 'horror';
    for(const a of this.active){if(a.def.tags.some(t=>def.tags.includes(t)))return 'tag '+a.def.id;if(a.def.not.includes(def.id)||def.not.includes(a.def.id))return 'not with '+a.def.id}
    if(forced)return '';
    if(def.stage>this.stage)return 'stage';if((this.rest[def.id]||0)>this.clock)return 'rest';if(this.active.length>=this.most)return 'full';if(this.active.length&&this.used+def.cost>this.work)return 'work';return '';
  }
  weight(def){const l=def.likely&&def.likely[this.host.room]||1;return def.w*l*(this.count[def.id]?1/(1+this.count[def.id]):1.6)}
  // Draws the next event of a kind, or null
  draw(kind){const l=this.events.filter(e=>e.kind===kind&&e.w>0&&!this.refuse(e));let sum=l.reduce((s,e)=>s+this.weight(e),0)*this.rnd();for(const e of l){sum-=this.weight(e);if(sum<=0)return e}return l[l.length-1]||null}
  // Between two shots, and before a shot
  hold(){const k=this.level*RATE.hold*(.7+.3*this.stage);return this.level>0&&this.rnd()<Math.min(.7,k)?this.draw('hold'):null}
  shot(){const k=this.level*RATE.shot*(.6+.4*this.stage);return this.level>0&&this.rnd()<Math.min(.75,k)?this.draw('shot'):null}
  // The guests of a match are rolled once, at its start. If more than one comes, they come at the same time.
  guests(){
    const l=this.level,room=this.host.room;this.plan=[];if(l<=0)return this.plan;let turn=0;
    for(const e of this.events)if(e.chance&&inMap(e,room)){const p=((e.at&&e.at[room])??e.chance)*(l>1?l:l<1?Math.max(.3,l):1),hit=this.rnd()<p;if(hit)this.plan.push({id:e.id,turn:turn=turn||2+Math.floor(this.rnd()*7)})}
    return this.plan;
  }
  // Called with the number of each turn: who is due?
  due(turn){const l=this.plan.filter(p=>turn>=p.turn);if(!l.length)return [];this.plan=this.plan.filter(p=>!l.includes(p));const out=[];for(const p of l){const d=event(p.id),no=this.refuse(d);if(!no||no==='full'||no==='work'||no==='stage')out.push(p.id);else if(no!=='people'&&no!=='horror'&&no!=='off'&&no!=='map')this.plan.push({...p,turn:turn+1})}return out}

  // ── running ──
  // how: {forced: by hand or by another event, by: who started it}
  start(id,how={}){
    const def=typeof id==='string'?this.events.find(e=>e.id===id):id,no=this.refuse(def,{forced:true,...how});if(no)return null;
    const run={def,t:0,time:def.time*(how.long||1),how,ending:false};let made;
    try{made=this.host.make(def,run)}catch(e){this.host.broke&&this.host.broke(def,e);return null}
    if(!made)return null;run.it=made;if(made.time)run.time=made.time;this.active.push(run);this.total++;this.count[def.id]=(this.count[def.id]||0)+1;this.rest[def.id]=this.clock+run.time+def.cool/Math.max(.5,this.level||1);this.host.started&&this.host.started(run);return run;
  }
  // Every event ends here, and only here
  end(run,why='time'){
    const i=this.active.indexOf(run);if(i<0)return;this.active.splice(i,1);run.ending=true;run.why=why;try{run.it.end&&run.it.end(why)}catch(e){this.host.broke&&this.host.broke(run.def,e)}this.host.ended&&this.host.ended(run);
  }
  stop(id){const r=this.get(id);if(r)this.end(r,'stopped')}
  // Everything stops at once: another map, another mode, a new match, the chaos switched off
  clear(why='cleared'){for(const r of this.active.slice())this.end(r,why)}
  // quietly: nothing new begins, what runs goes on
  step(dt,{quietly=false}={}){
    this.clock+=dt;
    for(const r of this.active.slice()){r.t+=dt;let more=true;try{more=r.it.step?r.it.step(dt,r.t,clamp(r.t/r.time,0,1))!==false:true}catch(e){this.host.broke&&this.host.broke(r.def,e);this.end(r,'broke');continue}if(!more||r.t>=r.time)this.end(r)}
    if(quietly||!this.host.on()||this.level<=0)return;
    this.next-=dt;if(this.next<=0){const e=this.draw('any');if(e)this.start(e,{forced:false});this.next=this.pause()*(e?1:.35)}
  }
  pause(){const s=RATE.quiet/(this.level*(.7+.3*this.stage));return s*(.55+this.rnd()*.9)}
}
