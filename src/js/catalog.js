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

const hasText=key=>{try{return !!localStorage.getItem(key)}catch{return false}};
function hasSave(id){
  if(id==='wheelie')return hasText('sfwl.save.2');
  if(id==='drift')return hasText('portAzure.save.v3');
  if(id==='username')return (read('nameCollection',[])||[]).length>0;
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
const displayName=()=>{const p=person();return p.name||p.username||(rolledName()?'@'+rolledName():'Guest')};
function avatar(id){
  if(id==='love'||id==='rage')return '<span class="sticker '+(id==='rage'?'ragebird':'lovebird')+'"></span>';
  if(id==='pig')return '<span class="pig-face"></span>';
  if(id==='star')return picture('eye-star','','avatar-star');
  if(id==='shush')return picture('shush','','avatar-shush');
  return DRAWINGS.duck;
}
