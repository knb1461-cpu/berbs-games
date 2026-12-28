// Save backups: a file with everything this browser has saved. It works with and without an account.
const SAVE_GROUPS=[
  {name:'SF Wheelie Life',has:k=>k.startsWith('sfwl.')||k==='wheelie-rush.bay.v1'},
  {name:'Drift RNG!',has:k=>k.startsWith('portAzure.')},
  {name:'Roll a Username',has:k=>k==='berbs.games.nameCollection'||k==='berbs.games.equippedName'},
  {name:'Mini game records',has:k=>k.startsWith('berbs.games.best.')||k.startsWith('berbs.games.fewestTurns.')},
  {name:'Launcher settings and favorites',has:()=>true}
];
const groupOf=k=>SAVE_GROUPS.find(g=>g.has(k)).name;

function savedItems(){
  const items={};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(Logic.ownsKey(k))items[k]=localStorage.getItem(k)}}catch{}
  return items;
}
// [{name, size}] for every part that has something saved.
function saveSummary(items=savedItems()){
  const size={};
  for(const [k,v] of Object.entries(items))size[groupOf(k)]=(size[groupOf(k)]||0)+k.length+v.length;
  return SAVE_GROUPS.filter(g=>size[g.name]).map(g=>({name:g.name,size:size[g.name]}));
}
const sizeText=n=>n<1024?'under 1 KB':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';

function makeBackup(now=new Date()){
  const all=savedItems(),items={},damaged=[];
  for(const k of Object.keys(all).sort()){try{JSON.parse(all[k]);items[k]=all[k]}catch{damaged.push(k)}}
  return {file:{app:'berbs-games',kind:'save-backup',version:1,createdAt:now.toISOString(),items},damaged};
}
const dateStamp=(now=new Date())=>{const two=n=>String(n).padStart(2,'0');return now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate())};
function download(name,text,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type}));link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}
function downloadBackup(){
  const now=new Date(),{file,damaged}=makeBackup(now);
  if(!Object.keys(file.items).length){tell('There is nothing saved in this browser yet.');return}
  download('berbs-games-saves-'+dateStamp(now)+'.json',JSON.stringify(file,null,1),'application/json');
  tone([659,784,988],.07);
  tell(damaged.length?'Backup downloaded. '+damaged.length+' damaged save could not be included.':'Backup downloaded. Keep the file somewhere safe.',4200);
}

let beforeRestore=null;   // what was here before the last restore, for Undo
function putBack(items){
  for(const k of Object.keys(savedItems()))if(!(k in items))localStorage.removeItem(k);
  for(const [k,v] of Object.entries(items))localStorage.setItem(k,v);
}
async function restoreBackup(file){
  try{
    if(file.size>2e7)throw Error("That file is too big to be a Berb's Games backup.");
    const {items,createdAt}=Logic.readBackup(await file.text());
    const open=await gamesOpen();
    if(open.length)throw Error('Close your open game tabs first. A running game would save over the backup.');
    const list=saveSummary(items).map(g=>'<li>'+escText(g.name)+'</li>').join('');
    const when=createdAt?new Date(createdAt).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'an unknown day';
    const cloud=Account.state()==='in'?'<p>You are signed in, so it goes to your account as well. What the account has now stays there as an older version.</p>':'';
    const sure=await question('Load this backup?','<p>Made on '+escText(when)+'. It replaces what this browser has now for:</p><ul class="found">'+list+'</ul>'+cloud+'<p>You can undo it until you close this page.</p>','Load it');
    if(!sure)return;
    // Checked again: a game could have been opened while the question was on screen.
    if((await gamesOpen()).length)throw Error('A game was just opened. Close it and try again.');
    const old=savedItems();
    try{for(const [k,v] of Object.entries(items))localStorage.setItem(k,v)}
    catch{putBack(old);throw Error('This browser ran out of room, so your old saves were put back.')}
    beforeRestore=old;backInCloud();
    reloadMemory();tone([523,659,784,1047],.08);tell('Backup loaded.',3200);
  }catch(e){tone([330,247],.12);tell(e.message||'That backup could not be read.',5200)}
}
async function undoRestore(){
  if(!beforeRestore)return;
  if((await gamesOpen()).length){tell('Close your open game tabs first.',4200);return}
  try{putBack(beforeRestore);beforeRestore=null;backInCloud();reloadMemory();tell('Your earlier saves are back.',3200)}
  catch{tell('That did not work. Your browser may be out of room.',4200)}
}
// A loaded backup counts as the player's own choice, so the cloud keeps a copy of what it replaces.
function backInCloud(){
  if(!Cloud.on())return;
  Api.inTurn('cloud',async()=>{for(const slot of Rules.SLOT_IDS)if(Store.known(slot))Store.note(slot,{why:'picked'})}).then(()=>Cloud.look());
}
// Saved values changed underneath us: read them all again and redraw. Quiet: not while somebody is typing on the page.
function reloadMemory(quiet){
  favorites=loadFavorites();recent=loadRecent();profile=loadProfile();sounds=read('sounds',true)!==false;
  showSound();applyLook();clockMinute='';
  if(!launcher.hidden){drawClock();showNews();if(quiet&&typing()){drawMenus(page);drawWho()}else refreshPage()}
}
