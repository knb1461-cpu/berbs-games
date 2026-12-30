// The save file: settings, coins, things you own, lessons, secrets, challenges. It lives in this browser only.
// Every change keeps the save before it as a second copy. Every payout has a number and is paid once.
import {START,ITEMS,PAY,CHALLENGES} from './data.js';
import {random,hash,clamp} from './math.js';
import {openGame,lastMode,layout} from './stored.js';

export const KEY='pool24z.save.1',BACKUP=KEY+'.backup',VERSION=1;
const clone=v=>JSON.parse(JSON.stringify(v)),is=v=>v&&typeof v==='object'&&!Array.isArray(v);
export const blank=()=>({
  v:VERSION,n:0,coins:START.coins,earned:0,
  settings:{quality:'auto',music:.55,effects:.85,ambience:.6,muted:false,captions:true,shake:true,flashes:true,motion:true,guide:'full',aim:'drag',numbers:false,fast:false,camera:'cue',board:'classic'},
  owned:{balls:[START.balls],cues:[START.cue],cloth:['green','blue'],rooms:[START.room]},gear:{balls:START.balls,cue:START.cue,cloth:START.cloth,room:START.room},
  sets:[{name:'Loadout 1',gear:null},{name:'Loadout 2',gear:null},{name:'Loadout 3',gear:null}],pin:null,paid:[],
  lessons:[0,0,0,0,0,0],lessonsPaid:false,secrets:{},hints:{},daily:{day:'',list:[]},best:{crazy:0,china:0,run:0,combo:0},
  stats:{racks:0,wins:0,won:{rookie:0,regular:0,expert:0},crazy:0,china:0,pots:0},last:null,resume:null,layouts:[null,null,null],china:{hit:false,scenes:[]},welcomed:false
});
const KINDS={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room'},CHOICES={quality:['auto','low','mid','high'],guide:['full','short','off'],aim:['drag','click'],camera:['cue','wide','top'],board:['classic','midnight']};
export const item=(kind,id)=>Array.isArray(ITEMS[kind])?ITEMS[kind].find(i=>i.id===id):undefined;

// Takes what is usable from a stored save and fills the gaps. Anything strange becomes the normal value.
export function repair(raw){
  const o=blank();if(!is(raw)||raw.v!==VERSION)return null;const num=(v,d,lo=0,hi=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):d;
  o.n=num(raw.n,0);o.coins=Math.floor(num(raw.coins,o.coins));o.earned=Math.floor(num(raw.earned,0));
  if(is(raw.settings))for(const k in o.settings){const v=raw.settings[k];if(typeof o.settings[k]==='number')o.settings[k]=num(v,o.settings[k],0,1);else if(CHOICES[k]?CHOICES[k].includes(v):typeof v==='boolean')o.settings[k]=v}
  for(const k in o.owned)if(is(raw.owned)&&Array.isArray(raw.owned[k]))for(const id of raw.owned[k])if(item(k,id)&&!o.owned[k].includes(id))o.owned[k].push(id);
  for(const k in KINDS){const g=KINDS[k];if(is(raw.gear)&&o.owned[k].includes(raw.gear[g]))o.gear[g]=raw.gear[g]}
  if(Array.isArray(raw.sets))raw.sets.slice(0,3).forEach((s,i)=>{if(!is(s))return;if(typeof s.name==='string'&&s.name.trim())o.sets[i].name=s.name.slice(0,18);if(is(s.gear)&&Object.keys(KINDS).every(k=>o.owned[k].includes(s.gear[KINDS[k]])))o.sets[i].gear=clone(s.gear)});
  if(typeof raw.pin==='string'&&item(...raw.pin.split(':')))o.pin=raw.pin;if(Array.isArray(raw.paid))o.paid=raw.paid.filter(p=>typeof p==='string').slice(-300);
  if(Array.isArray(raw.lessons))o.lessons=o.lessons.map((_,i)=>num(raw.lessons[i],0,0,9));o.lessonsPaid=raw.lessonsPaid===true;
  for(let i=1;i<=30;i++){if(is(raw.secrets)&&raw.secrets[i])o.secrets[i]=num(raw.secrets[i],1,1,9e15);if(is(raw.hints)&&raw.hints[i])o.hints[i]=num(raw.hints[i],1,1,2)}
  if(is(raw.daily)&&typeof raw.daily.day==='string'&&Array.isArray(raw.daily.list))o.daily={day:raw.daily.day,list:raw.daily.list.filter(c=>is(c)&&CHALLENGES.some(q=>q.id===c.id)).slice(0,3).map(c=>({id:c.id,have:num(c.have,0),got:c.got===true,seen:Array.isArray(c.seen)?c.seen.filter(s=>typeof s==='string').slice(0,20):[]}))};
  for(const k in o.best)o.best[k]=Math.floor(num(raw.best&&raw.best[k],0));if(is(raw.stats)){for(const k of ['racks','wins','crazy','china','pots'])o.stats[k]=num(raw.stats[k],0);if(is(raw.stats.won))for(const k in o.stats.won)o.stats.won[k]=num(raw.stats.won[k],0)}
  o.last=lastMode(raw.last);o.resume=openGame(raw.resume);if(Array.isArray(raw.layouts))o.layouts=[0,1,2].map(i=>layout(raw.layouts[i]));
  if(is(raw.china)){o.china.hit=raw.china.hit===true;if(Array.isArray(raw.china.scenes))o.china.scenes=raw.china.scenes.filter(s=>typeof s==='string').slice(-8)}o.welcomed=raw.welcomed===true;
  return o;
}

export class Save{
  constructor(storage,{now=()=>Date.now(),day=null}={}){this.storage=storage;this.now=now;this.day=day||(()=>{const d=new Date(this.now());return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});this.works=true;this.newer=false;this.onchange=null;this.load()}
  read(key){try{const t=this.storage.getItem(key);return t?JSON.parse(t):null}catch{return null}}
  load(){
    this.from='new';let d=null;
    try{if(!this.storage)throw 0;const t=KEY+'.test';this.storage.setItem(t,'1');this.storage.removeItem(t)}catch{this.works=false}
    if(this.works){const raw=this.read(KEY);if(is(raw)&&raw.v>VERSION){this.newer=true;this.works=false}else{d=repair(raw);if(d)this.from='save';else{d=repair(this.read(BACKUP));if(d)this.from='backup'}}}
    this.data=d||blank();this.today();return this;
  }
  write(){
    this.data.n++;if(this.works)try{const old=this.storage.getItem(KEY);if(old&&repair(this.read(KEY)))this.storage.setItem(BACKUP,old);this.storage.setItem(KEY,JSON.stringify(this.data))}catch{this.works=false;this.onblocked&&this.onblocked()}
    this.onchange&&this.onchange(this.data);return this;
  }
  // Another tab saved something: take over what is newer.
  refresh(){const d=this.works&&repair(this.read(KEY));if(d&&d.n>this.data.n){this.data=d;this.onchange&&this.onchange(d);return true}return false}
  set(k,v){this.data.settings[k]=v;return this.write()}
  owns(kind,id){return this.data.owned[kind].includes(id)}
  // Pays the coins of one finished rack or run. The same number never pays twice.
  pay(id,lines){const total=lines.reduce((s,l)=>s+l.coins,0);if(this.data.paid.includes(id))return {paid:false,total:0,lines};this.data.paid.push(id);if(this.data.paid.length>300)this.data.paid.splice(0,this.data.paid.length-300);this.data.coins+=total;this.data.earned+=total;this.write();return {paid:true,total,lines}}
  buy(kind,id){const it=item(kind,id);if(!it)return 'unknown';if(this.owns(kind,id))return 'owned';if(it.price===undefined)return 'earned';if(this.data.coins<it.price)return 'poor';this.data.coins-=it.price;this.data.owned[kind].push(id);if(this.data.pin===kind+':'+id)this.data.pin=null;this.write();return 'ok'}
  give(kind,id){if(this.owns(kind,id))return false;this.data.owned[kind].push(id);this.write();return true}
  equip(kind,id){if(!this.owns(kind,id))return false;this.data.gear[KINDS[kind]]=id;this.write();return true}
  storeSet(i,name){const s=this.data.sets[i];s.gear=clone(this.data.gear);if(name)s.name=name.slice(0,18);this.write()}
  wearSet(i){const s=this.data.sets[i];if(!s.gear)return false;this.data.gear=clone(s.gear);this.write();return true}
  // Secrets: 25 coins for each, once.
  get found(){return Object.keys(this.data.secrets).length}
  secret(id){if(this.data.secrets[id])return null;this.data.secrets[id]=this.now();this.data.coins+=PAY.secret;this.data.earned+=PAY.secret;const n=this.found;if(n===30&&!this.owns('cues','afterhours'))this.data.owned.cues.push('afterhours');this.write();return {n,mark:n===10||n===20||n===30?n:0,coins:PAY.secret}}
  // Three challenges a day, one of each size. Missing a day costs nothing.
  today(){const day=this.day(),d=this.data.daily;if(d.day===day&&d.list.length===3)return d.list;const rnd=random(hash('pool24z '+day));this.data.daily={day,list:[50,75,100].map(c=>({id:rnd.pick(CHALLENGES.filter(q=>q.coins===c)).id,have:0,got:false,seen:[]}))};return this.data.daily.list}
  track(on,amount=1,key=''){
    let changed=false;const done=[];for(const c of this.today()){const q=CHALLENGES.find(x=>x.id===c.id);if(q.on!==on||c.have>=q.goal)continue;if(q.distinct){if(c.seen.includes(key))continue;c.seen.push(key);c.have=c.seen.length}else if(q.best)c.have=Math.max(c.have,amount);else c.have+=amount;c.have=Math.min(c.have,q.goal);changed=true;if(c.have>=q.goal)done.push(q)}
    if(changed)this.write();return done;
  }
  collect(id){const c=this.today().find(x=>x.id===id),q=CHALLENGES.find(x=>x.id===id);if(!c||c.got||c.have<q.goal)return 0;c.got=true;this.data.coins+=q.coins;this.data.earned+=q.coins;this.write();return q.coins}
  export(){const t=btoa(unescape(encodeURIComponent(JSON.stringify(this.data))));return 'POOL24Z-1-'+hash(t).toString(36)+'-'+t}
  // Looks at a copied save without using it yet
  inspect(text){const m=/^POOL24Z-1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(String(text).replace(/\s+/g,''));if(!m||hash(m[2]).toString(36)!==m[1])return null;try{return repair(JSON.parse(decodeURIComponent(escape(atob(m[2])))))}catch{return null}}
  import(text){const d=this.inspect(text);if(!d)return false;d.n=Math.max(d.n,this.data.n);this.data=d;this.today();this.write();return true}
}

// What a finished rack or run pays, line by line
export const payNormal=({rival,balls,won})=>{const p=PAY.normal,l=[{text:'Rack finished',coins:p.rack}],b=Math.min(p.ballMost,balls*p.ball);if(b)l.push({text:balls===1?'1 group ball':balls+' group balls',coins:b});if(won)l.push({text:'Win bonus',coins:p.win[rival]||0});return l};
export const payCrazy=({points,cleared})=>{const p=PAY.crazy,l=[{text:'Run finished',coins:p.run}],b=Math.min(p.most,Math.floor(points/p.pointsPerCoin));if(b)l.push({text:points.toLocaleString('en-US')+' points',coins:b});if(cleared)l.push({text:'Table cleared',coins:p.clear});return l};
export const payChina=({hits,skill})=>{const p=PAY.china;if(!hits)return [{text:'No break hit the rack',coins:0}];const l=[{text:'Three breaks finished',coins:p.run},{text:hits===1?'1 good break':hits+' good breaks',coins:hits*p.breakHit}],b=Math.min(p.most,Math.floor(skill/p.pointsPerCoin));if(b)l.push({text:skill.toLocaleString('en-US')+' skill points',coins:b});return l};
