// The games, the changelog and the built-in announcements (from src/data and content/, added by the build).
const CATALOG=%%GAMES%%;
const UPDATES=%%UPDATES%%;
const BUILT_IN=%%CONTENT%%;

let content=Logic.newerContent(BUILT_IN,BUILT_IN);
let games=Logic.applyStatus(CATALOG.games,BUILT_IN.gameStatus);
let updates=UPDATES.updates;        // together with the entries from the dashboard, once they arrive (news.js)
const allIds=new Set(CATALOG.games.map(g=>g.id));
const gameById=id=>games.find(g=>g.id===id);
const gameByRoute=key=>games.find(g=>g.launch&&g.launch.route===key);
const shelf=name=>games.filter(g=>g.shelf===name);

// ---- covers. Existing art is kept as it was; unreleased games get the eye-star.
const posterSVG=id=>DRAWINGS.posters[id].trim().replace(' class="poster-graphic"','');
const eyeStar=()=>picture('eye-star','An eye at the center of a glowing star','oracle');
const COVERS={
  grapes:()=>picture('grapes','A wide-eyed grin full of green grapes','photo')+'<span class="speedlines"></span>',
  'question-star':()=>'<span class="artgrid"></span>'+eyeStar()+'<span class="pixelq"><b>?</b><b>?</b><b>?</b><b>?</b></span>',
  drift:()=>'<span class="artgrid"></span>'+eyeStar()+DRAWINGS.sky+DRAWINGS.car,
  shush:()=>'<span class="mystery">'+DRAWINGS.horns+picture('shush','A yellow face holding a finger to its lips')+'</span><span class="caution"></span>',
  poster:g=>DRAWINGS.posters[g.id],
  'poster-duck':g=>DRAWINGS.duck+DRAWINGS.posters[g.id],
  'poster-pig':g=>'<span class="pig-cover"></span>'+DRAWINGS.posters[g.id],
  eye:g=>'<span class="artgrid"></span>'+eyeStar()+'<span class="doodles">'+icon(g.doodle)+icon(g.doodle)+icon(g.doodle)+'</span>'
};
const cover=g=>COVERS[g.cover](g);
const coverClass=g=>'art art-'+g.cover.split('-')[0]+' cover-'+g.cover;

// ---- what this browser remembers about the player
const loadFavorites=()=>{const v=read('favorites',[]);return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[])};
let favorites=loadFavorites();

// A game's own book of progress (src/shared/rules.js says what is in it). Every change is stored right away.
function openBook(id){
  let b=Rules.book(read(id+'.save',null),id),held=0;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),of=(part,k)=>own(b[part],k)?b[part][k]:0,store=()=>{if(held)return true;b=Rules.book(b,id);return save(id+'.save',b)};
  return {
    best:k=>of('best',k),low:k=>of('low',k),count:k=>of('count',k),has:k=>b.has.includes(k),get:(k,other)=>own(b.set,k)?b.set[k]:other,
    // The next four answer whether anything changed: a new record, a lower number, the new total, something unlocked.
    beat(k,n){n=Math.floor(n);if(!(n>of('best',k)))return false;b.best[k]=n;store();return true},
    under(k,n){const old=of('low',k);if(!(n>0)||old&&n>=old)return false;b.low[k]=n;store();return true},
    add(k,n=1){b.count[k]=of('count',k)+n;store();return b.count[k]},
    win(k){if(b.has.includes(k))return false;b.has.push(k);store();return true},
    put(k,v){b.set[k]=v;store()},
    all(work){held++;try{work()}finally{held--}return store()}   // several changes, stored once
  };
}
const bookStarted=id=>Rules.bookUsed(Rules.book(read(id+'.save',null),id));

const hasText=key=>{try{return !!localStorage.getItem(key)}catch{return false}};
function hasSave(id){
  if(id==='wheelie')return hasText('sfwl.save.2');
  if(id==='drift')return hasText('portAzure.save.v3');
  if(id==='pool24z')return hasText('pool24z.save.1');
  if(id==='username'&&(read('nameCollection',[])||[]).length>0||bookStarted(id))return true;
  if(id==='memory')return Number(read('fewestTurns.memory',0))>0;
  return Number(read('best.'+id,0))>0;
}
// People who played before this launcher existed keep their place: anything with a save is listed once.
function loadRecent(){
  const saved=read('recent',null);
  if(saved===null){
    const found=CATALOG.games.filter(g=>g.launch&&hasSave(g.id)).map(g=>({id:g.id,at:0,n:0}));
    if(found.length)save('recent',found);
    return found;
  }
  return Logic.cleanRecent(saved,allIds);
}
let recent=loadRecent();
const lastPlayed=id=>{const r=recent.find(r=>r.id===id);return r?r.at:0};
function remember(id){recent=Logic.addRecent(loadRecent(),id,Date.now());save('recent',recent)}
const playedWhen=r=>r.at?Logic.ago(r.at,Date.now()):'save found on this device';

function bestScore(id){
  if(id==='memory'){const n=Number(read('fewestTurns.memory',0))||0;return n>0?n+' turns':''}
  const n=Math.max(0,Number(read('best.'+id,0))||0);
  return n>0?n.toLocaleString('en-US'):'';
}

// Chess and Four in a Row have no score. There the strongest bot that was beaten counts.
function beaten(id){
  if(id!=='chess'&&id!=='four')return '';
  const book=openBook(id),b=[...BOTS].reverse().find(b=>book.count('beat-'+b.id));
  return b?b.label:'';
}
// All of it in a few words: "Best 440", "Best 11 turns", "Beat Hard".
const bestLine=id=>{const best=bestScore(id),bot=beaten(id);return best?'Best '+best:bot?'Beat '+bot:''};

// The medal that goes with it, as a small picture. Eight of the ten mini games have them.
const MEDAL_NAME=['','Bronze','Silver','Gold'];
function medalTag(id){
  const n=Rules.medal(id,Number(read(id==='memory'?'fewestTurns.memory':'best.'+id,0))||0);
  return n?'<i class="medal is-'+MEDAL_NAME[n].toLowerCase()+'" title="'+MEDAL_NAME[n]+' medal"></i><span class="sr"> '+MEDAL_NAME[n]+' medal</span>':'';
}

const AVATARS=[
  {id:'duck',label:'Berb'},{id:'love',label:'Love duck'},{id:'rage',label:'Rage duck'},
  {id:'pig',label:'Pig'},{id:'star',label:'Eye star'},{id:'shush',label:'Shush'}
];
function loadProfile(){
  const p=read('profile',{})||{};
  return {name:typeof p.name==='string'?p.name.slice(0,20):'',avatar:AVATARS.some(a=>a.id===p.avatar)?p.avatar:'duck',card:Rules.CARDS.some(c=>c.id===p.card)?p.card:'midnight'};
}
let profile=loadProfile();
const rolledName=()=>{const n=read('equippedName','');return typeof n==='string'&&/^[A-Za-z0-9_]{1,32}$/.test(n)?n:''};
// The rolled name the way the game shows it: in the color of its tier and with its finish.
function rolledLook(){
  const n=rolledName(),all=n?read('nameCollection',[]):[],v=(Array.isArray(all)?all:[]).find(v=>v&&v.name===n)||{},f=Names.FINISHES[v.fx],t=Names.TIERS[v.tier];
  return {html:n?'<span class="uname'+(f&&f.id?' fx-'+f.id:'')+'"'+(t?' style="--rarity:'+t.color+'"':'')+' data-text="@'+n+'">@'+n+'</span>':'',rare:t?'<span class="uname" style="--rarity:'+t.color+'">'+t.name+(f&&f.id?' · '+f.name:'')+'</span>':''};
}
// Whoever picked no other name wears the rolled one in big letters. Then the tag below says how rare it is.
const wearsRolled=()=>{const p=person();return !p.name&&!p.username&&!!rolledName()};
function rolledTag(){const l=rolledLook();return l.html?'<span class="rolled">'+(wearsRolled()&&l.rare||l.html)+'</span>':''}
const bigNameHTML=()=>wearsRolled()?rolledLook().html:escText(displayName());
const displayName=()=>{const p=person();return p.name||p.username||(rolledName()?'@'+rolledName():'Guest')};
function avatar(id){
  if(id==='love'||id==='rage')return '<span class="sticker '+(id==='rage'?'ragebird':'lovebird')+'"></span>';
  if(id==='pig')return '<span class="pig-face"></span>';
  if(id==='star')return picture('eye-star','','avatar-star');
  if(id==='shush')return picture('shush','','avatar-shush');
  return DRAWINGS.duck;
}
