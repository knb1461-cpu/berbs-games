// @ts-nocheck
// The server function of Berb's Games, for Supabase Edge Functions. It is put together by node tools/build.cjs,
// so change the files named below and not this one. How to put it online: docs/ACCOUNTS-SETUP.md

// ======== src/js/logic.js
// Decisions only: no page, no storage, no clock of its own. tools/check.cjs tests every function here.
const Logic=(()=>{
  const DAY=864e5;

  // The five statuses a card can show. "break" means development break.
  const STATUS={
    playable:{label:'Playable',says:'Ready to play'},
    beta:{label:'Beta',says:'Playable, still being worked on'},
    soon:{label:'Coming soon',says:'Not built yet'},
    maintenance:{label:'Maintenance',says:'Down for repairs'},
    break:{label:'Development break',says:'Updates are paused'}
  };

  // A Play button exists only when there is something to launch AND the status allows it.
  function canPlay(game){
    return !!(game&&game.launch&&game.launch.route)&&['playable','beta','break'].includes(game.status)&&game.access!=='closed';
  }

  // Lets content/announcements.json change a status (for example to maintenance) without a new build.
  // It can never invent a playable game: that still needs something to launch.
  function applyStatus(games,overrides){
    const map=overrides&&typeof overrides==='object'?overrides:{};
    return games.map(g=>{
      const next=Object.prototype.hasOwnProperty.call(map,g.id)?map[g.id]:null;
      if(!next||!Object.prototype.hasOwnProperty.call(STATUS,next)||next===g.status)return g;
      if(!g.launch&&next!=='soon'&&next!=='maintenance')return g;
      return {...g,status:next};
    });
  }

  // What the admin dashboard says about games: [{game, status, access, note}]. Its status wins over the file's.
  // access is everyone, accounts (sign in to play) or closed. It hides a button; it does not hide the game's code.
  function mixGames(games,fileStatus,rows){
    const by=new Map((Array.isArray(rows)?rows:[]).filter(r=>r&&typeof r.game==='string').map(r=>[r.game,r]));
    const status={...(fileStatus&&typeof fileStatus==='object'?fileStatus:{})};
    for(const r of by.values())if(r.status)status[r.game]=r.status;
    return applyStatus(games,status).map(g=>{
      const r=by.get(g.id);if(!r)return g;
      const access=['accounts','closed'].includes(r.access)?r.access:'everyone',note=typeof r.note==='string'?r.note.slice(0,140):'';
      return access==='everyone'&&!note?g:{...g,access,note};
    });
  }

  const day=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]).getTime():NaN};

  // UPDATED: changed since this player last opened it. The badge goes away once they play it.
  // NEW: marked "fresh" in games.json, out for less than 45 days, and never opened here.
  function badge(game,lastPlayed,now){
    if(!canPlay(game))return '';
    const out=day(game.released),changed=day(game.updated);
    const within=(t,days)=>now>=t&&now-t<days*DAY;
    if(changed>out&&!(lastPlayed>=changed)&&within(changed,45))return 'Updated';
    return game.fresh&&!(lastPlayed>0)&&within(out,45)?'New':'';
  }

  // ---- the changelog: the entries in the page and the ones from the dashboard, newest first. Same id: the dashboard's.
  const PARTS=['added','changed','fixed','known'],ABOUT={site:'Website',launcher:'Launcher',minis:'Mini games'};   // an entry is about one of these, or about one game
  function mixUpdates(own,more,ids){
    const good=(Array.isArray(more)?more:[]).filter(u=>u&&typeof u.id==='string'&&typeof u.title==='string'&&u.title&&(ids.has(u.game)||Object.keys(ABOUT).includes(u.game))&&Number.isFinite(day(u.date)))
      .map(u=>({id:u.id,game:u.game,title:u.title,version:String(u.version||''),build:String(u.build||''),date:u.date,...Object.fromEntries(PARTS.map(k=>[k,Array.isArray(u[k])?u[k].filter(t=>typeof t==='string'):[]]))}));
    const mine=new Set(good.map(u=>u.id));
    return [...good,...own.filter(u=>!mine.has(u.id))].map((u,i)=>[u,i]).sort((a,b)=>day(b[0].date)-day(a[0].date)||a[1]-b[1]).map(x=>x[0]);
  }

  // ---- announcements
  const NEWS={
    news:{label:'News',icon:'horn',rank:4},
    update:{label:'Update',icon:'calendar',rank:1},
    urgent:{label:'Server issue',icon:'warn',rank:0},
    release:{label:'New release',icon:'party',rank:2},
    event:{label:'Event',icon:'spark',rank:3}
  };
  const time=s=>{const t=Date.parse(s);return Number.isFinite(t)?t:null};
  function validNews(n){
    return !!n&&typeof n==='object'&&typeof n.id==='string'&&/^[\w.-]{1,80}$/.test(n.id)&&
      Object.prototype.hasOwnProperty.call(NEWS,n.type)&&typeof n.message==='string'&&n.message.trim().length>0&&
      (n.publishAt==null||time(n.publishAt)!==null)&&(n.expiresAt==null||time(n.expiresAt)!==null);
  }
  function newsState(n,now){
    const from=n.publishAt==null?-Infinity:time(n.publishAt),to=n.expiresAt==null?Infinity:time(n.expiresAt);
    return now<from?'scheduled':now>=to?'expired':'live';
  }
  // Most serious first, then newest. Hiding only works on announcements that allow it.
  function liveNews(list,now,hidden){
    const gone=new Set(hidden||[]);
    return list.filter(validNews).filter(n=>newsState(n,now)==='live'&&!(n.dismissible!==false&&gone.has(n.id)))
      .sort((a,b)=>NEWS[a.type].rank-NEWS[b.type].rank||(time(b.publishAt)||0)-(time(a.publishAt)||0));
  }
  const pastNews=(list,now)=>list.filter(validNews).filter(n=>newsState(n,now)==='expired').sort((a,b)=>time(b.expiresAt)-time(a.expiresAt));

  // The copy built into the page is the backup. A fetched file wins unless its date says it is older.
  function newerContent(builtIn,fetched){
    if(!fetched||typeof fetched!=='object'||!Array.isArray(fetched.announcements))return builtIn;
    const a=time(builtIn.updated)||0,b=time(fetched.updated);
    return b===null||b>=a?{updated:fetched.updated,announcements:fetched.announcements.filter(validNews),gameStatus:fetched.gameStatus||{}}:builtIn;
  }
  // Links in announcements may go to pages of this site or to normal web addresses, never to scripts.
  const safeLink=to=>typeof to==='string'&&(/^#[\w/-]*$/.test(to)||/^https:\/\/[^\s"'<>]+$/.test(to));

  // ---- finding games
  const plain=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function inCategory(game,cat){
    if(!cat||cat==='all')return true;
    if(cat==='ready')return canPlay(game);
    if(cat==='soon')return game.status==='soon';
    return (game.categories||[]).includes(cat);
  }
  function search(games,query,cat){
    const words=plain(query||'').split(' ').filter(Boolean);
    return games.filter(g=>inCategory(g,cat)).map((g,i)=>{
      const title=plain(g.title),rest=plain([g.tagline,g.blurb,g.pitch,STATUS[g.status].label,...(g.find||[])].filter(Boolean).join(' '));
      let score=0;
      for(const w of words){
        if(title.startsWith(w))score+=12;
        else if(title.split(' ').some(t=>t.startsWith(w)))score+=9;
        else if(title.includes(w))score+=5;
        else if(rest.split(' ').some(t=>t.startsWith(w)))score+=3;
        else return null;
      }
      return {g,score,i};
    }).filter(Boolean).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.g);
  }

  // One mini game is picked per calendar day, the same one for everybody.
  function dailyPick(list,date){
    if(!list.length)return null;
    const n=Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY);
    return list[(n*7+3)%list.length];
  }

  // ---- recently played
  const goodRecent=r=>!!r&&typeof r==='object'&&typeof r.id==='string'&&Number.isFinite(r.at)&&r.at>=0;
  function cleanRecent(list,ids){
    const seen=new Set();
    return (Array.isArray(list)?list:[]).filter(r=>goodRecent(r)&&ids.has(r.id)&&!seen.has(r.id)&&seen.add(r.id));
  }
  function addRecent(list,id,now){
    const old=list.find(r=>r.id===id);
    return [{id,at:now,n:(old&&Number.isInteger(old.n)?old.n:0)+1},...list.filter(r=>r.id!==id)].slice(0,40);
  }
  function ago(then,now){
    const s=Math.max(0,Math.round((now-then)/1000));
    if(s<60)return 'just now';
    const step=(n,unit)=>n+' '+unit+(n===1?'':'s')+' ago';
    if(s<3600)return step(Math.floor(s/60),'minute');
    if(s<86400)return step(Math.floor(s/3600),'hour');
    const d=Math.floor(s/86400);
    if(d===1)return 'yesterday';
    if(d<30)return step(d,'day');
    if(d<365)return step(Math.floor(d/30),'month');
    return step(Math.floor(d/365),'year');
  }

  // ---- save backups: only keys that belong to this site, only plain text values
  const SAVE_KEYS=['sfwl.save.2','sfwl.ranks','sfwl.bump.v1','wheelie-rush.bay.v1','portAzure.save.v3','portAzure.save.v3.backup','pool24z.save.1','pool24z.save.1.backup'];
  const SAVE_PREFIXES=['berbs.games.','sfwl.vault.'];
  const ownsKey=k=>typeof k==='string'&&k.length<200&&(SAVE_KEYS.includes(k)||SAVE_PREFIXES.some(p=>k.startsWith(p)&&k.length>p.length));
  function readBackup(text){
    let data;try{data=JSON.parse(text)}catch{throw Error("That file isn't a Berb's Games backup.")}
    // The file from "Download my data" holds the cloud saves of an account. It can be loaded the same way.
    if(data&&data.app==='berbs-games'&&data.kind==='account-data'&&Array.isArray(data.saves))
      data={...data,kind:'save-backup',items:Object.assign({},...data.saves.map(s=>s&&typeof s.items==='object'&&!Array.isArray(s.items)?s.items:{}))};
    if(!data||data.app!=='berbs-games'||data.kind!=='save-backup'||!data.items||typeof data.items!=='object'||Array.isArray(data.items))throw Error("That file isn't a Berb's Games backup.");
    if(data.version!==1)throw Error('That backup was made by a newer version of the site.');
    const items={};
    for(const [k,v] of Object.entries(data.items)){
      if(!ownsKey(k)||typeof v!=='string')continue;
      try{JSON.parse(v)}catch{throw Error('That backup is damaged, so nothing was changed.')}
      items[k]=v;
    }
    if(!Object.keys(items).length)throw Error('That backup has no saves in it.');
    return {createdAt:time(data.createdAt),items};
  }

  return {STATUS,NEWS,PARTS,ABOUT,canPlay,applyStatus,mixGames,mixUpdates,badge,validNews,newsState,liveNews,pastNews,newerContent,safeLink,plain,inCategory,search,dailyPick,cleanRecent,addRecent,ago,SAVE_KEYS,SAVE_PREFIXES,ownsKey,readBackup,day};
})();

// ======== src/shared/rules.js
// Rules for accounts, cloud saves and achievements. Decisions only: no page, no storage, no network.
// The build puts this same file into the website, the admin page and the server, so the three can never disagree.
// The website uses it to help the player. What counts is the server, which checks everything again.
const Rules=(()=>{
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const parse=(s,fallback)=>{try{const v=JSON.parse(s);return v==null?fallback:v}catch{return fallback}};
  const list=v=>Array.isArray(v)?v:[];
  const num=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
  const HOME='berbs.games.';

  // ---- names and passwords
  const RESERVED=['admin','administrator','berb','berbs','berbsgames','mod','moderator','owner','official','staff','support','system','server','guest','player','null','undefined','deleted'];
  const COMMON=['password','password1','password12','password123','passw0rd','passwort','12345678','123456789','1234567890','0123456789','87654321','987654321','11111111','00000000','qwertyuiop','qwerty12','qwerty123','qwertyui','asdfghjkl','asdfghjk','zxcvbnm1','iloveyou','sunshine','princess','football','baseball','basketball','superman','spiderman','minecraft','fortnite','roblox123','pokemon1','pokemon123','letmein1','welcome1','dragon12','monkey12','abcd1234','abc12345','abcdefgh','abcdefghi','trustno1','starwars','computer','whatever','batman123','1q2w3e4r','1qaz2wsx','hello123','changeme','berbsgames','wheelielife','driftrng','duckduck'];
  const nameKey=s=>String(s||'').trim().toLowerCase();
  // Each check returns '' when all is well, otherwise a sentence for the player.
  function usernameProblem(s){
    if(typeof s!=='string'||!s)return 'Pick a username.';
    if(s.length<3)return 'Usernames need at least 3 characters.';
    if(s.length>20)return 'Usernames can have 20 characters at most.';
    if(!/^[A-Za-z0-9_]+$/.test(s))return 'Only letters, numbers and _ work in a username.';
    if(!/[A-Za-z]/.test(s))return 'A username needs at least one letter.';
    if(RESERVED.includes(nameKey(s).replace(/_/g,'')))return 'That name is reserved. Pick another one.';
    return '';
  }
  function passwordProblem(s,username=''){
    if(typeof s!=='string'||!s)return 'Pick a password.';
    if(s.length<8)return 'Passwords need at least 8 characters.';
    // The sign-in service only looks at the first 72 bytes, so nothing longer is accepted.
    if(new TextEncoder().encode(s).length>72)return 'That password is too long.';
    const low=s.toLowerCase(),me=nameKey(username);
    if(COMMON.includes(low)||/^(.)\1+$/.test(s))return 'Too many people use that password. Try a few random words.';
    if(me&&(low===me||low.replace(/[^a-z]/g,'')===me.replace(/[^a-z]/g,'')&&me.length>3))return "Your password can't be your username.";
    return '';
  }
  // Display names: letters of any language, digits, spaces and a few signs. No invisible characters.
  function cleanName(s,trusted=false){
    const name=String(s==null?'':s).normalize('NFKC').replace(/\s+/g,' ').trim();
    if(!name)return {name:''};
    if([...name].length>20)return {error:'Display names can have 20 characters at most.'};
    if(!/^[\p{L}\p{M}\p{N} _.,!?'&+*~^$#()\-]+$/u.test(name))return {error:'That name has a character that does not work here.'};
    if(!trusted&&RESERVED.includes(name.toLowerCase().replace(/[^a-z]/g,'')))return {error:'That name is reserved. Pick another one.'};
    return {name};
  }

  // ---- what a player can pick
  const AVATARS=['duck','love','rage','pig','star','shush'];
  // Two of the card themes have to be earned. The server checks that too.
  const CARDS=[
    {id:'midnight',label:'Midnight',needs:0},{id:'grape',label:'Grape',needs:0},{id:'sunset',label:'Sunset',needs:0},
    {id:'mint',label:'Mint',needs:0},{id:'checker',label:'Race day',needs:5},{id:'gold',label:'Solid gold',needs:12}
  ];
  const cardOpen=(id,won)=>{const c=CARDS.find(c=>c.id===id);return !!c&&won>=c.needs};

  // ---- cloud save slots: which saved values belong together. The keys are the games' own and never change.
  const MINIS=['lander','blitz','memory','patrol','four','stack','chess','snake','dash','pig'],BEST=['lander','blitz','patrol','stack','snake','dash','pig'];
  // The highest score that can really happen, worked out from each game's own scoring. Duck Dash and Star Stack never
  // end by themselves, so theirs is what a whole day without a single break would bring.
  const TOP={lander:2510,blitz:6250,patrol:3680,snake:4020,pig:1000,dash:5e6,stack:1e8};
  // Bronze, silver and gold for the first way to play each game. The games show them, the achievements count them. In Match
  // Mix the lower number is the better one.
  const MEDALS={lander:[600,1200,1800],blitz:[400,1800,4500],patrol:[700,1800,3300],stack:[2000,6000,15000],snake:[150,400,900],dash:[700,2000,5000],pig:[25,45,70],memory:[18,14,12]};
  // 0 none, 1 bronze, 2 silver, 3 gold.
  const medal=(game,n)=>{const l=own(MEDALS,game)?MEDALS[game]:null;return l&&n>0?l.filter(x=>l[0]>l[2]?n<=x:n>=x).length:0};
  const FEWEST_TURNS=8;
  // ---- a game's own book of progress: one saved value, berbs.games.<game>.save, always in this shape. A game that keeps its
  // progress this way gets cloud saves, putting two computers together and backups without any code of its own.
  //   best: the higher number counts      low: the lower number counts      count: adds up over all computers
  //   has: what was unlocked              set: what the player picked, the newest choice counts
  // CAPS holds the numbers that cannot really happen. They are left out.
  const CAPS={tennis:{rally:20000,longest:20000,fastest:60}};
  const WORD=/^[a-z0-9][a-z0-9-]{0,29}$/;
  const bookGame=k=>{const m=/^berbs\.games\.([a-z]+)\.save$/.exec(k);return m?m[1]:''};
  function book(v,game=''){
    const out={version:1,best:{},low:{},count:{},has:[],set:{}},caps=own(CAPS,game)?CAPS[game]:{},words=o=>isObject(o)?Object.keys(o).filter(k=>WORD.test(k)).sort():[];
    if(!isObject(v))return out;
    for(const part of ['best','low','count'])for(const k of words(v[part]).slice(0,80)){const n=v[part][k];if(Number.isInteger(n)&&n>0&&n<=(part==='best'&&own(caps,k)?caps[k]:1e9))out[part][k]=n}
    out.has=[...new Set(list(v.has).filter(x=>typeof x==='string'&&WORD.test(x)))].slice(0,200);
    for(const k of words(v.set).slice(0,40)){const x=v.set[k];if(typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||typeof x==='string'&&x.length<=60||Array.isArray(x)&&x.length<=12&&x.every(y=>typeof y==='string'&&y.length<=40))out.set[k]=x}
    return out;
  }
  const inBook=(b,part,k)=>own(b[part],k)?b[part][k]:0;
  const bookUsed=b=>b.has.length>0||['best','low','count'].some(p=>Object.keys(b[p]).length>0);
  const bookAdds=(a,b)=>a.has.some(x=>!b.has.includes(x))||['best','count'].some(p=>Object.keys(a[p]).some(k=>a[p][k]>inBook(b,p,k)))||Object.keys(a.low).some(k=>!own(b.low,k)||a.low[k]<b.low[k]);
  function joinBooks(was,a,b,game){
    const old=was||book(null),out=book(null),keys=p=>new Set([...Object.keys(a[p]),...Object.keys(b[p])]);
    for(const k of keys('best'))out.best[k]=Math.max(inBook(a,'best',k),inBook(b,'best',k));
    for(const k of keys('low'))out.low[k]=Math.min(inBook(a,'low',k)||Infinity,inBook(b,'low',k)||Infinity);
    for(const k of keys('count')){const n=inBook(a,'count',k),m=inBook(b,'count',k);out.count[k]=Math.max(n,m,was?n+m-inBook(old,'count',k):0)}
    out.has=[...b.has,...a.has];
    for(const k of keys('set'))out.set[k]=own(a.set,k)&&(!own(b.set,k)||JSON.stringify(a.set[k])!==JSON.stringify(old.set[k]))?a.set[k]:b.set[k];
    return book(out,game);
  }

  const LAUNCHER=['favorites','recent','hiddenNews','readNews','seenUpdate','sounds','setting.theme','setting.motion','setting.boot','setting.hours'];
  const SLOTS={
    wheelie:{label:'SF Wheelie Life',games:['wheelie'],whole:true,owns:k=>['sfwl.save.2','sfwl.ranks','sfwl.bump.v1','wheelie-rush.bay.v1'].includes(k)||/^sfwl\.vault\.[a-z0-9_-]{3,24}$/.test(k)},
    drift:{label:'Drift RNG!',games:['drift'],whole:true,owns:k=>k==='portAzure.save.v3'||k==='portAzure.save.v3.backup'},
    pool24z:{label:'pool24z',games:['pool24z'],whole:true,owns:k=>k==='pool24z.save.1'||k==='pool24z.save.1.backup'},
    // records: these only ever get better, whichever way two copies are put together.
    tennis:{label:'Table Tennis',games:['tennis'],records:true,owns:k=>bookGame(k)==='tennis'},
    username:{label:'Roll a Username',games:['username'],owns:k=>k===HOME+'nameCollection'||k===HOME+'equippedName'||bookGame(k)==='username'},
    minis:{label:'Mini game records',games:MINIS,records:true,owns:k=>k===HOME+'fewestTurns.memory'||k.startsWith(HOME+'best.')&&BEST.includes(k.slice(HOME.length+5))||MINIS.includes(bookGame(k))},
    // The effects level is missing on purpose: it belongs to the computer, not to the player.
    launcher:{label:'Launcher settings and favorites',games:[],owns:k=>k.startsWith(HOME)&&LAUNCHER.includes(k.slice(HOME.length))}
  };
  const SLOT_IDS=Object.keys(SLOTS);
  const slotOf=k=>typeof k==='string'?SLOT_IDS.find(id=>SLOTS[id].owns(k))||'':'';
  const slotOfGame=id=>SLOT_IDS.find(s=>SLOTS[s].games.includes(id))||'';
  const LIMIT={slot:900000,keys:60};
  const sizeOf=items=>Object.entries(items).reduce((n,[k,v])=>n+k.length+v.length,0);

  // Takes only what belongs in the slot and can be read. Scores that cannot happen are left out.
  function clean(slot,items){
    const out={},dropped=[];
    if(!own(SLOTS,slot)||!isObject(items))return {items:out,dropped:['everything']};
    for(const k of Object.keys(items).sort()){
      const v=items[k];
      if(!SLOTS[slot].owns(k)||typeof v!=='string'||parse(v,undefined)===undefined&&v!=='null'){dropped.push(k);continue}
      const game=bookGame(k);
      if(game){const b=parse(v,null);if(isObject(b))out[k]=JSON.stringify(book(b,game));else dropped.push(k);continue}
      if(slot==='minis'&&!goodScore(k,parse(v,0))){if(parse(v,0)!==0)dropped.push(k);continue}
      out[k]=v;
    }
    return {items:out,dropped};
  }
  function goodScore(k,n){
    if(typeof n!=='number'||!Number.isInteger(n)||n<=0)return false;
    if(k===HOME+'fewestTurns.memory')return n>=FEWEST_TURNS&&n<=100000;
    return n<=TOP[k.slice(HOME.length+5)];
  }

  // A short fingerprint: "is this still the save I uploaded?" Drift RNG and pool24z copy their last save to .backup every
  // time, so that key does not count as a change.
  function sum(items){
    let a=0xdeadbeef,b=0x41c6ce57;
    const eat=s=>{for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^1,2654435761);b=Math.imul(b^2,1597334677)};
    for(const k of Object.keys(items).sort())if(!k.endsWith('.backup')){eat(k);eat(items[k])}
    a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);
    return (4294967296*(2097151&b)+(a>>>0)).toString(36);
  }

  // ---- reading the games' saves
  const bookIn=(items,game)=>book(parse(items[HOME+game+'.save'],null),game);
  const RIVALS=['duck','love','pig','star','rage','shush'];   // of Table Tennis, the way they have to be beaten
  function open(slot,items){
    if(slot==='wheelie'){
      const p=parse(items['sfwl.save.2'],{}).profile;
      return {profile:isObject(p)?p:{},vaults:Object.keys(items).filter(k=>k.startsWith('sfwl.vault.')).length};
    }
    if(slot==='drift'){const d=parse(items['portAzure.save.v3'],{});return isObject(d)?d:{}}
    if(slot==='pool24z'){const p=parse(items['pool24z.save.1'],{});return isObject(p)?p:{}}
    if(slot==='tennis'){const b=bookIn(items,'tennis');return {book:b,beaten:RIVALS.filter(r=>inBook(b,'count',r)).length}}
    if(slot==='username')return {names:list(parse(items[HOME+'nameCollection'],[])).filter(goodRoll),equipped:parse(items[HOME+'equippedName'],''),book:bookIn(items,'username')};
    if(slot==='minis'){
      const out={books:Object.fromEntries(MINIS.map(g=>[g,bookIn(items,g)])),memory:num(parse(items[HOME+'fewestTurns.memory'],0))};
      for(const g of BEST)out[g]=num(parse(items[HOME+'best.'+g],0));
      return out;
    }
    return {favorites:list(parse(items[HOME+'favorites'],[])).filter(x=>typeof x==='string'),recent:list(parse(items[HOME+'recent'],[])).filter(goodRecent)};
  }
  const goodRoll=v=>isObject(v)&&typeof v.name==='string'&&/^[A-Za-z0-9_]{1,32}$/.test(v.name)&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<6;
  const finish=v=>Number.isInteger(v.fx)&&v.fx>0&&v.fx<5?v.fx:0;   // Shiny, Neon, Holo, Glitch
  const goodRecent=r=>isObject(r)&&typeof r.id==='string'&&/^[a-z][a-z0-9-]{0,30}$/.test(r.id)&&Number.isFinite(r.at)&&r.at>=0;
  const doneIn=(p,k)=>isObject(p.trip39)&&isObject(p.trip39[k])?Object.keys(p.trip39[k]).filter(i=>p.trip39[k][i]&&+i>=1&&+i<=50).length:0;
  const driftLevel=d=>1+Math.floor(Math.sqrt(Math.max(0,num(d.xp))/480));
  const cars=d=>list(d.owned).filter(n=>num(n)>0).length;
  const extra=d=>isObject(d.plus)?d.plus:{},rivals=d=>{const b=extra(d).beat;return isObject(b)?[0,1,2].reduce((n,k)=>n+Math.min(3,Math.floor(num(b[k]))),0):0};   // three courses with three rivals each
  const inside=(o,k)=>isObject(o[k])?o[k]:{},secrets=p=>Object.keys(inside(p,'secrets')).filter(i=>p.secrets[i]&&+i>=1&&+i<=30).length,poolWon=p=>inside(inside(p,'stats'),'won');   // pool24z
  const luckyCats=d=>new Set(list(extra(d).cats).filter(i=>Number.isInteger(i)&&i>=0&&i<20)).size;

  const say=(n,one,many)=>n.toLocaleString('en-US')+' '+(n===1?one:many||one+'s');
  const cash=n=>'$'+Math.floor(num(n)).toLocaleString('en-US');
  // One line that lets a player tell two saves apart.
  function summary(slot,items){
    const s=open(slot,items);
    if(slot==='wheelie'){
      const bits=items['sfwl.save.2']?[cash(s.profile.cash),say(list(s.profile.owned).length,'bike'),...[['done','mission'],['found','secret']].map(([k,word])=>[doneIn(s.profile,k),word]).filter(x=>x[0]).map(x=>say(...x))]:[];
      if(s.vaults)bits.push(say(s.vaults,'in-game rider account'));
      return bits.join(' · ');
    }
    if(slot==='drift')return items['portAzure.save.v3']?[cash(s.money),'level '+driftLevel(s),say(cars(s),'car')].join(' · '):'';
    if(slot==='pool24z'){const n=num(inside(s,'stats').wins),found=secrets(s);return items['pool24z.save.1']?[say(Math.floor(num(s.coins)),'coin'),n?say(n,'rack')+' won':'',found?found+' of 30 secrets':''].filter(Boolean).join(' · '):''}
    if(slot==='tennis'){const rally=inBook(s.book,'best','rally'),won=inBook(s.book,'count','won');return [s.beaten?s.beaten+' of 6 rivals beaten':won?say(won,'win'):'',rally?'rally of '+rally:''].filter(Boolean).join(' · ')}
    if(slot==='username'){const n=inBook(s.book,'count','rolls');return [s.names.length?say(s.names.length,'saved name'):'',n?say(n,'roll'):''].filter(Boolean).join(' · ')}
    if(slot==='minis'){const n=Object.values(s).filter(v=>v>0).length;return n?say(n,'record'):''}
    return [s.favorites.length?say(s.favorites.length,'favorite'):'',s.recent.length?say(s.recent.length,'game')+' played':''].filter(Boolean).join(' · ');
  }
  // Is there anything in here a player would miss? A game that was only opened once does not count. Money from a code,
  // a new paint job or other clothes do count, even if nothing was driven yet.
  const FRESH={look:'1u0v8xsyplw',builds:'1555ekebqh7'};   // the rider and the cars the way the two games hand them out
  const any=(o,keys)=>keys.some(k=>{const v=o[k];return v===true||num(v)>0||!!v&&typeof v==='object'&&Object.keys(v).length>0});
  const differs=(o,k,v)=>own(o,k)&&o[k]!==v,altered=(v,print)=>isObject(v)||Array.isArray(v)?sum({x:JSON.stringify(v)})!==print:false;
  function hasProgress(slot,items){
    const s=open(slot,items);
    // The first secret of SF Wheelie Life is where every new rider starts, so it takes a second one.
    if(slot==='wheelie'){const p=s.profile;return s.vaults>0||num(p.distance)>200||list(p.owned).length>1||doneIn(p,'found')>1||differs(p,'cash',1500)||differs(p,'name','Rider')||altered(p.look,FRESH.look)||
      any(p,['earned','best','tricks','gags','stars','escaped','upgrades','stylePoints','stopBest','collect','missions','redemptions','purchases','unlocks','deeds','goals','mods','presets','closet','homes','wardrobe','sets','jayden','early','stuntPark'])}
    if(slot==='drift')return num(s.distance)>200||cars(s)>1||differs(s,'money',5500)||differs(s,'rolls',3)||differs(s,'name','Driver')||altered(s.builds,FRESH.builds)||
      any(s,['earned','runs','xp','jobs','events','total','codes','claims','passes','records','pending','outfit','all']);
    // pool24z: a rack that was only looked at does not count, one with a shot in it does.
    if(slot==='pool24z'){const open=inside(s,'resume');return num(s.earned)>0||differs(s,'coins',100)||secrets(s)>0||list(s.lessons).some(n=>num(n)>0)||any(inside(s,'stats'),['racks','wins','crazy','china','pots'])||any(inside(s,'best'),['crazy','china','run','combo'])||
      num(inside(open,'match').shots)>0||num(inside(open,'run').shot)>0||list(s.layouts).some(isObject)||list(s.sets).some(x=>isObject(x)&&isObject(x.gear))}
    if(slot==='tennis')return bookUsed(s.book);
    if(slot==='username')return s.names.length>0||bookUsed(s.book);
    if(slot==='minis')return Object.values(s).some(v=>v>0)||Object.values(s.books).some(bookUsed);
    return s.favorites.length>0||s.recent.some(r=>num(r.n)>0);
  }

  // Numbers that contradict each other. Such a save is still stored, because losing somebody's progress over a mistake
  // here would be worse, but it earns no achievements and will never count for anything players share.
  function doubts(slot,items){
    const s=open(slot,items),out=[],odd=(when,text)=>{if(when)out.push(text)};
    const count=v=>v===undefined||typeof v==='number'&&Number.isFinite(v)&&v>=0;
    if(slot==='wheelie'&&items['sfwl.save.2']){
      const p=s.profile,c=isObject(p.career)?p.career:{};
      for(const k of ['cash','earned','best','seconds','distance','tricks'])odd(!count(p[k]),k+' is not a normal number');
      // The game starts with $1,500 and adds every payment to "earned" as well.
      odd(num(p.cash)>1500+num(p.earned)+1,'more money than was ever earned');
      odd(new Set(list(p.collect)).size!==list(p.collect).length||list(p.collect).some(i=>!Number.isInteger(i)||i<0||i>23),'bolts that do not exist');
      odd(num(c.total)>0&&Array.isArray(c.runs)&&c.runs.reduce((a,n)=>a+num(n),0)<num(c.total),'more jobs than were done');
    }
    if(slot==='drift'&&items['portAzure.save.v3']){
      for(const k of ['money','earned','xp','best','total','distance','runs','jobs','wins'])odd(!count(s[k]),k+' is not a normal number');
      odd(num(s.money)>5500+num(s.earned)+1,'more money than was ever earned');
      odd(num(s.best)>num(s.total)+1,'a best run bigger than all runs together');
      odd(num(s.wins)>num(s.events),'more wins than events');
      odd(num(s.best)>0&&num(s.runs)<1,'a best run without a run');
      odd(rivals(s)>num(extra(s).won),'more rivals beaten than races won');
    }
    if(slot==='pool24z'&&items['pool24z.save.1']){
      const t=inside(s,'stats'),won=poolWon(s);
      for(const [k,v] of [['coins',s.coins],['earned',s.earned],['racks',t.racks],['wins',t.wins]])odd(!count(v),k+' is not a normal number');
      // The game starts with 100 coins and adds every payment to "earned" as well.
      odd(num(s.coins)>100+num(s.earned),'more coins than were ever earned');
      odd(num(t.wins)>num(t.racks),'more racks won than played');
      odd(['rookie','regular','expert'].reduce((n,k)=>n+num(won[k]),0)>num(t.wins),'more rivals beaten than racks won');
      odd(num(inside(s,'best').crazy)>0&&num(t.crazy)<1,'a best Crazy run without a run');
    }
    if(slot==='tennis'){
      const n=RIVALS.map(r=>inBook(s.book,'count',r));
      odd(n.reduce((a,b)=>a+b,0)>inBook(s.book,'count','won'),'more rivals beaten than matches won');
      odd(n.some((v,i)=>v&&i&&!n[i-1]),'a rival beaten before the one in front');
    }
    return out;
  }

  // ---- achievements. "of" reads the number from the opened save; the server awards one when it reaches "goal".
  const opened=(l,ids)=>ids.filter(id=>l.recent.some(r=>r.id===id&&num(r.n)>0)).length;
  const tier=n=>u=>u.names.filter(x=>x.tier>=n).length;
  const medals=least=>m=>Object.keys(MEDALS).filter(g=>medal(g,m[g])>=least).length,beat=(m,game,...bots)=>bots.reduce((n,b)=>n+inBook(m.books[game],'count','beat-'+b),0);
  const ACHIEVEMENTS=[
    {id:'wheelie-first',slot:'wheelie',game:'wheelie',title:'First flight',text:'Hold a wheelie for 5 meters.',goal:5,of:s=>num(s.profile.best)},
    {id:'wheelie-100',slot:'wheelie',game:'wheelie',title:'Century rider',text:'One wheelie, 100 meters long.',goal:100,of:s=>num(s.profile.best)},
    {id:'wheelie-30s',slot:'wheelie',game:'wheelie',title:'Found the balance point',text:'Stay on one wheel for 30 seconds.',goal:30,of:s=>Math.floor(num(s.profile.seconds))},
    {id:'wheelie-10km',slot:'wheelie',game:'wheelie',title:'Around the Bay',text:'Ride 10 kilometers in total.',goal:10,of:s=>Math.floor(num(s.profile.distance)/1000)},
    {id:'wheelie-jobs',slot:'wheelie',game:'wheelie',title:'Clocked in',text:'Finish 10 jobs.',goal:10,of:s=>num(isObject(s.profile.career)?s.profile.career.total:0)},
    {id:'wheelie-bikes',slot:'wheelie',game:'wheelie',title:'Too many bikes',text:'Own 5 bikes.',goal:5,of:s=>new Set(list(s.profile.owned)).size},
    {id:'wheelie-story',slot:'wheelie',game:'wheelie',title:'Main character',text:'Finish 15 different career missions.',goal:15,of:s=>doneIn(s.profile,'done')},
    {id:'wheelie-bolts',slot:'wheelie',game:'wheelie',title:'Bolt hunter',text:'Find all 24 hidden bolts.',goal:24,of:s=>new Set(list(s.profile.collect)).size},
    {id:'wheelie-secrets',slot:'wheelie',game:'wheelie',title:'Very nosy',text:'Find 10 secrets around the city.',goal:10,of:s=>doneIn(s.profile,'found')},
    {id:'wheelie-secrets-all',slot:'wheelie',game:'wheelie',title:'I have no life',text:'Find all 50 secrets.',goal:50,of:s=>doneIn(s.profile,'found')},

    {id:'drift-first',slot:'drift',game:'drift',title:'Sideways',text:'Bank your first drift.',goal:1,of:d=>num(d.runs)},
    {id:'drift-5000',slot:'drift',game:'drift',title:'Local talent',text:'Score 5,000 in one run.',goal:5000,of:d=>num(d.best)},
    {id:'drift-combo',slot:'drift',game:'drift',title:'Chain reaction',text:'Reach a 5x combo.',goal:5,of:d=>num(d.combo)},
    {id:'drift-win',slot:'drift',game:'drift',title:'Podium',text:'Win a competition.',goal:1,of:d=>num(d.wins)},
    {id:'drift-jobs',slot:'drift',game:'drift',title:'Special delivery',text:'Finish 10 deliveries.',goal:10,of:d=>num(d.jobs)},
    {id:'drift-level',slot:'drift',game:'drift',title:'Getting serious',text:'Reach level 10.',goal:10,of:driftLevel},
    {id:'drift-cars',slot:'drift',game:'drift',title:'Full house',text:'Own 5 different cars.',goal:5,of:cars},
    {id:'drift-all',slot:'drift',game:'drift',title:'The whole lineup',text:'Own all 15 cars.',goal:15,of:cars},
    {id:'drift-rival',slot:'drift',game:'drift',title:'First to the goal',text:'Beat a rival in a race.',goal:1,of:rivals},
    {id:'drift-rivals',slot:'drift',game:'drift',title:'Nobody left',text:'Beat all nine rivals.',goal:9,of:rivals},
    {id:'drift-cats',slot:'drift',game:'drift',title:'Cat person',text:'Find all 20 lucky cats.',goal:20,of:luckyCats},

    {id:'pool-first',slot:'pool24z',game:'pool24z',title:'Called it',text:'Win a rack in Normal.',goal:1,of:p=>num(inside(p,'stats').wins)},
    {id:'pool-expert',slot:'pool24z',game:'pool24z',title:'New shark in town',text:'Beat the Expert.',goal:1,of:p=>num(poolWon(p).expert)},
    {id:'pool-crazy',slot:'pool24z',game:'pool24z',title:'Perfectly normal',text:'Score 2,500 points in one Crazy run.',goal:2500,of:p=>num(inside(p,'best').crazy)},
    {id:'pool-lessons',slot:'pool24z',game:'pool24z',title:"Teacher's pet",text:'Finish all six lessons.',goal:6,of:p=>list(p.lessons).slice(0,6).filter(n=>num(n)>0).length},
    {id:'pool-secrets',slot:'pool24z',game:'pool24z',title:'What was that?',text:'Find 10 of the 30 secrets.',goal:10,of:secrets},

    {id:'tennis-first',slot:'tennis',game:'tennis',title:'Sorry, Berb',text:'Win your first match.',goal:1,of:t=>inBook(t.book,'count','won')},
    {id:'tennis-rally',slot:'tennis',game:'tennis',title:'Do not blink',text:'Hit 40 balls in one Rally.',goal:40,of:t=>inBook(t.book,'best','rally')},
    {id:'tennis-clean',slot:'tennis',game:'tennis',title:'Eleven to zip',text:'Win a game 11 to 0.',goal:1,of:t=>inBook(t.book,'count','clean')},
    {id:'tennis-all',slot:'tennis',game:'tennis',title:'Keep it down',text:'Beat all six rivals.',goal:6,of:t=>t.beaten},

    {id:'snake-200',slot:'minis',game:'snake',title:'Grape expectations',text:'Score 200 in Grape Snake.',goal:200,of:m=>m.snake},
    {id:'dash-1000',slot:'minis',game:'dash',title:'Fast duck',text:'Score 1,000 in Duck Dash.',goal:1000,of:m=>m.dash},
    {id:'stack-2000',slot:'minis',game:'stack',title:'High rise',text:'Score 2,000 in Star Stack.',goal:2000,of:m=>m.stack},
    {id:'pig-25',slot:'minis',game:'pig',title:'Pig wrangler',text:'Catch 25 pigs in one round.',goal:25,of:m=>m.pig},
    {id:'lander-450',slot:'minis',game:'lander',title:'Soft landing',text:'Score 450 in Moon Lander.',goal:450,of:m=>m.lander},
    {id:'blitz-all',slot:'minis',game:'blitz',title:'Not one brick left',text:'Clear the first wall in Brick Blitz.',goal:375,of:m=>m.blitz},
    {id:'patrol-700',slot:'minis',game:'patrol',title:'Clear skies',text:'Score 700 in Star Patrol.',goal:700,of:m=>m.patrol},
    {id:'memory-12',slot:'minis',game:'memory',title:'Elephant memory',text:'Match everything in 12 turns or fewer.',goal:1,of:m=>m.memory>=FEWEST_TURNS&&m.memory<=12?1:0},
    {id:'chess-hard',slot:'minis',game:'chess',title:'Checkmate, boss',text:'Beat Hard or Boss in Chess, without Undo and Hint.',goal:1,of:m=>beat(m,'chess','rage','shush')},
    {id:'four-boss',slot:'minis',game:'four',title:'Told you so',text:'Beat the Boss in Four in a Row, without Undo and Hint.',goal:1,of:m=>beat(m,'four','shush')},
    {id:'mini-medals',slot:'minis',game:'',title:'Shiny things',text:'Win a medal in all eight mini games that have them.',goal:8,of:medals(1)},
    {id:'mini-gold',slot:'minis',game:'',title:'Heavy pockets',text:'Win gold in three mini games.',goal:3,of:medals(3)},

    {id:'name-epic',slot:'username',game:'username',title:'Rare air',text:'Save an Epic name or better.',goal:1,of:tier(3)},
    {id:'name-mythic',slot:'username',game:'username',title:'One of one',text:'Save a Mythic name.',goal:1,of:tier(5)},
    {id:'name-100',slot:'username',game:'username',title:'One more, then bed',text:'Roll 100 names.',goal:100,of:u=>inBook(u.book,'count','rolls')},
    {id:'name-words',slot:'username',game:'username',title:'Walking dictionary',text:'Find 100 words for the album.',goal:100,of:u=>u.book.has.filter(w=>/^[abc]-/.test(w)).length},
    {id:'name-finish',slot:'username',game:'username',title:'Extra sauce',text:'Save a name with a finish.',goal:1,of:u=>u.names.filter(v=>finish(v)>0).length},

    {id:'site-hearts',slot:'launcher',game:'',title:'Big heart',text:'Put a heart on 3 games.',goal:3,of:l=>new Set(l.favorites).size},
    {id:'site-minis',slot:'launcher',game:'',title:'One of each',text:'Open all ten mini games.',goal:10,of:l=>opened(l,SLOTS.minis.games)}
  ];
  // [{id, now, goal, done}] for one slot. A save with doubts shows its numbers but wins nothing.
  function progress(slot,items){
    const s=open(slot,items),trusted=!doubts(slot,items).length;
    return ACHIEVEMENTS.filter(a=>a.slot===slot).map(a=>{const now=Math.max(0,Math.min(a.goal,Math.floor(num(a.of(s)))));return {id:a.id,now,goal:a.goal,done:trusted&&now>=a.goal}});
  }
  const won=(slot,items)=>progress(slot,items).filter(p=>p.done).map(p=>p.id);

  // ---- putting two versions together. base is the version both started from, or null.
  // Returns the merged items, or null when only the player can decide.
  function merge(slot,base,mine,theirs){
    if(sum(mine)===sum(theirs))return {...theirs,...mine};
    if(SLOTS[slot].whole){
      if(!Object.keys(mine).length||base&&sum(base)===sum(mine))return {...theirs};
      if(!Object.keys(theirs).length||base&&sum(base)===sum(theirs))return {...mine};
      return null;
    }
    const books=k=>{const g=bookGame(k),at=o=>book(parse(o[k],null),g);return JSON.stringify(joinBooks(base?at(base):null,at(mine),at(theirs),g))};
    if(SLOTS[slot].records){
      const out={};
      for(const k of new Set([...Object.keys(mine),...Object.keys(theirs)])){
        if(bookGame(k)){out[k]=books(k);continue}
        const both=[mine[k],theirs[k]].filter(v=>v!==undefined&&goodScore(k,parse(v,0))).map(v=>parse(v,0));
        if(both.length)out[k]=JSON.stringify(k.includes('fewestTurns')?Math.min(...both):Math.max(...both));
      }
      return out;
    }
    if(slot==='username'){
      const a=open(slot,mine),b=open(slot,theirs),was=base?open(slot,base):null,out=new Map();
      for(const v of [...a.names,...b.names]){const fx=Math.max(finish(v),out.has(v.name)?finish(out.get(v.name)):0);if(!out.has(v.name)||fx)out.set(v.name,{name:v.name,tier:v.tier,...(fx?{fx}:{})})}
      const equipped=was&&a.equipped===was.equipped?b.equipped:a.equipped||b.equipped;
      let names=[...out.values()];
      // The game keeps 200 names. Over that, the most common of the oldest ones go first, never the one being worn.
      const worth=v=>[1,2,3,4,5,8][v.tier]+[0,4,6,8,10][finish(v)];
      while(names.length>200){
        let worst=-1;names.forEach((v,i)=>{if(v.name!==equipped&&(worst<0||worth(v)<=worth(names[worst])))worst=i});
        names.splice(worst,1);
      }
      const next={};
      if(names.length)next[HOME+'nameCollection']=JSON.stringify(names);
      if(equipped&&out.has(equipped))next[HOME+'equippedName']=JSON.stringify(equipped);
      const at=HOME+'username.save';if(own(mine,at)||own(theirs,at))next[at]=books(at);
      return next;
    }
    return mergeLauncher(base||{},mine,theirs);
  }
  // SF Wheelie Life has riders of its own, each with a password. When a player picks one of two saves, riders that only
  // exist in the other one come along instead of disappearing.
  function withRiders(picked,other){
    const out={...picked};
    for(const [k,v] of Object.entries(other))if(k.startsWith('sfwl.vault.')&&!own(out,k)&&Object.keys(out).length<LIMIT.keys&&sizeOf(out)+k.length+v.length<LIMIT.slot)out[k]=v;
    return out;
  }
  // Is there anything in "mine" that "theirs" does not have yet?
  function adds(slot,mine,theirs){
    if(SLOTS[slot].whole)return sum(mine)!==sum(theirs);
    const a=open(slot,mine),b=open(slot,theirs);
    if(slot==='tennis')return bookAdds(a.book,b.book);
    if(slot==='minis')return Object.keys(a).some(k=>a[k]>0&&(!(b[k]>0)||(k==='memory'?a[k]<b[k]:a[k]>b[k])))||MINIS.some(g=>bookAdds(a.books[g],b.books[g]));
    if(slot==='username')return a.names.some(v=>!b.names.some(w=>w.name===v.name&&finish(w)>=finish(v)))||bookAdds(a.book,b.book);
    return a.favorites.some(id=>!b.favorites.includes(id))||a.recent.some(r=>num(r.n)>0&&!b.recent.some(q=>q.id===r.id));
  }
  function mergeLauncher(base,mine,theirs){
    const out={},has=o=>k=>own(o,HOME+k),get=(o,k,f)=>parse(o[HOME+k],f);
    const put=(k,v)=>{out[HOME+k]=JSON.stringify(v)};
    const either=k=>has(mine)(k)||has(theirs)(k);
    if(either('favorites')){
      const b=new Set(list(get(base,'favorites',[]))),a=list(get(mine,'favorites',[])),c=list(get(theirs,'favorites',[]));
      // Added on either side stays added. Taken off on one side is taken off.
      put('favorites',[...new Set([...c,...a])].filter(id=>typeof id==='string'&&!(b.has(id)&&(!a.includes(id)||!c.includes(id)))).slice(0,200));
    }
    if(either('recent')){
      const map=l=>new Map(list(l).filter(goodRecent).map(r=>[r.id,r])),b=map(get(base,'recent',[])),a=map(get(mine,'recent',[])),c=map(get(theirs,'recent',[])),rows=[];
      for(const id of new Set([...a.keys(),...c.keys()])){
        const x=a.get(id),y=c.get(id),z=b.get(id);
        if(z&&(!x&&y.at<=z.at||!y&&x.at<=z.at))continue;
        const n=r=>r&&Number.isInteger(r.n)?r.n:0;
        rows.push({id,at:Math.max(x?x.at:0,y?y.at:0),n:Math.max(n(x),n(y),z?n(x)+n(y)-n(z):0)});
      }
      put('recent',rows.sort((p,q)=>q.at-p.at).slice(0,40));
    }
    for(const k of ['hiddenNews','readNews'])if(either(k)){
      // "Show again" in Settings empties the hidden list on purpose, so an emptied list wins over an unchanged one.
      const b=list(get(base,k,[])),a=list(get(mine,k,[])),c=list(get(theirs,k,[]));
      put(k,(b.length&&(!a.length||!c.length)?(a.length?a:c).filter(id=>!b.includes(id)):[...new Set([...c,...a])]).filter(id=>typeof id==='string'&&id.length<=80).slice(-120));
    }
    for(const k of ['seenUpdate','sounds','setting.theme','setting.motion','setting.boot','setting.hours']){
      const at=HOME+k;
      if(own(mine,at)&&mine[at]!==base[at])out[at]=mine[at];else if(own(theirs,at))out[at]=theirs[at];
    }
    return out;
  }

  // ---- build numbers such as 2026.12.27.1. An older page must never write over a newer version's save.
  function newerBuild(a,b){
    const p=String(a||'').split('.').map(Number),q=String(b||'').split('.').map(Number);
    if(p.some(Number.isNaN)||q.some(Number.isNaN))return false;
    for(let i=0;i<Math.max(p.length,q.length);i++)if((p[i]||0)!==(q[i]||0))return (p[i]||0)>(q[i]||0);
    return false;
  }

  // ---- feedback
  const FEEDBACK=['bug','idea','other'];
  const NEWS_ICONS=['horn','calendar','warn','party','spark','cone','gear','pad','screen','check','sun','moon','grape'];

  return {HOME,RESERVED,usernameProblem,passwordProblem,cleanName,nameKey,AVATARS,CARDS,cardOpen,SLOTS,SLOT_IDS,slotOf,slotOfGame,book,bookUsed,LIMIT,sizeOf,TOP,MEDALS,MINIS,medal,clean,sum,open,summary,hasProgress,doubts,ACHIEVEMENTS,progress,won,merge,withRiders,adds,newerBuild,FEEDBACK,NEWS_ICONS,isObject};
})();

function createApi(options){

// ======== backend/src/base.js
// What every action uses: settings, the database, the sign-in service, limits and small crypto helpers.
// The build puts all files of this folder inside one function, createApi(options). options.env reads a setting by name.
// The tests pass their own clock and settings; on Supabase the real ones are used (see serve.js).
const env=options.env,web=options.fetch||((...a)=>fetch(...a)),clock=options.now||(()=>Date.now());
const VERSION='f7ae5d353519';   // a fingerprint of the whole file, filled in by the build

// New Supabase projects keep their keys in a small list, older ones in a single value. Both work.
function keyFrom(name,oldName){
  try{const all=JSON.parse(env(name)||'');const v=all.default||Object.values(all)[0];if(typeof v==='string'&&v)return v}catch{}
  return env(oldName)||'';
}
const PROJECT=(env('SUPABASE_URL')||'').replace(/\/+$/,'');
const SECRET=keyFrom('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY');
const PUBLIC=keyFrom('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY')||SECRET;

// ---- saying no. A Refusal is an answer for the person; every other error is a fault on our side.
class Refusal extends Error{
  constructor(code,message,status,extra){super(message);this.code=code;this.status=status;this.extra=extra}
}
// Things that happen in normal use (a taken name, a conflict) come back with status 200 and ok:false.
function refuse(code,message,status=200,extra={}){throw new Refusal(code,message,status,extra)}

const iso=(ms=clock())=>new Date(ms).toISOString();
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isObject=Rules.isObject;
// Plain text from outside: no control or invisible characters, no longer than allowed. "line" also takes out line breaks.
const tidy=(s,max)=>typeof s==='string'?s.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,'').trim().slice(0,max).toWellFormed():'';
const line=(s,max)=>tidy(typeof s==='string'?s.replace(/\s+/g,' '):'',max);
const whole=(v,low,high)=>Number.isInteger(v)&&v>=low&&v<=high?v:null;

// ---- database, through Supabase's own address for it. Only this server has the key.
async function rest(method,path,body,prefer,wantCount){
  const headers={apikey:SECRET,Accept:'application/json'};
  if(!SECRET.startsWith('sb_'))headers.Authorization='Bearer '+SECRET;
  if(body!==undefined)headers['Content-Type']='application/json';
  if(prefer)headers.Prefer=prefer;
  const answer=await web(PROJECT+'/rest/v1/'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const text=await answer.text();
  let data=null;try{data=text?JSON.parse(text):null}catch{}
  if(!answer.ok){
    const e=new Error('database answered '+answer.status+' '+(data&&data.code||'')+' '+(data&&data.message||''));
    e.db=data&&data.code||String(answer.status);throw e;
  }
  return wantCount?Number((answer.headers.get('content-range')||'').split('/')[1])||0:data;
}
// {a:1, b:null, c:{gt:x}, d:[1,2]} becomes a=eq.1&b=is.null&c=gt.x&d=in.(1,2)
function where(filter){
  return Object.entries(filter).map(([k,v])=>{
    if(v===null)return k+'=is.null';
    if(Array.isArray(v))return k+'=in.('+v.map(encodeURIComponent).join(',')+')';
    if(typeof v==='object'){const [op,x]=Object.entries(v)[0];return k+'='+op+'.'+encodeURIComponent(x)}
    return k+'=eq.'+encodeURIComponent(v);
  }).join('&');
}
const db={
  rows:(table,filter,select,more='')=>rest('GET',table+'?'+[where(filter),'select='+select,more].filter(Boolean).join('&')),
  one:async(table,filter,select)=>(await db.rows(table,filter,select,'limit=1'))[0]||null,
  count:(table,filter,select)=>rest('GET',table+'?'+[where(filter),'select='+select,'limit=1'].filter(Boolean).join('&'),undefined,'count=exact',true),
  add:(table,row,select)=>select?rest('POST',table+'?select='+select,row,'return=representation'):rest('POST',table,row,'return=minimal'),
  // Adds what is not there yet and returns only the new rows.
  addNew:(table,rows,key,select)=>rest('POST',table+'?on_conflict='+key+'&select='+select,rows,'resolution=ignore-duplicates,return=representation'),
  put:(table,row,key)=>rest('POST',table+'?on_conflict='+key,row,'resolution=merge-duplicates,return=minimal'),
  // Returns the rows that were really changed. An empty list means the filter matched nothing.
  change:(table,filter,patch,select)=>rest('PATCH',table+'?'+where(filter)+'&select='+select,patch,'return=representation'),
  drop:(table,filter)=>rest('DELETE',table+'?'+where(filter),undefined,'return=minimal')
};

// ---- the sign-in service (Supabase Auth). It keeps the passwords; this server never stores one.
async function auth(method,path,{token,body,secret}={}){
  const key=secret?SECRET:PUBLIC,headers={apikey:key,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;else if(!key.startsWith('sb_'))headers.Authorization='Bearer '+key;
  const answer=await web(PROJECT+'/auth/v1/'+path,{method,headers,body:body?JSON.stringify(body):undefined});
  let data={};try{data=await answer.json()||{}}catch{}
  return {ok:answer.ok,status:answer.status,data,code:typeof data.error_code==='string'?data.error_code:typeof data.code==='string'?data.code:''};
}
const authFault=r=>{throw new Error('sign-in service answered '+r.status+' '+r.code)};

// ---- crypto. Everything random comes from the system's own generator.
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>new Uint8Array((s.match(/../g)||[]).map(x=>parseInt(x,16)));
const utf8=s=>new TextEncoder().encode(s);
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',utf8(s)));
// Takes the same time whether the first or the last character differs.
function same(a,b){
  if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
// Codes people write down: no I, O, 0 or 1, so nothing can be misread. 16 characters are 80 random bits.
const LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=(groups=4)=>Array.from(bytes(groups*4),(b,i)=>(i&&i%4===0?'-':'')+LETTERS[b%32]).join('');
const codeHash=s=>sha('berbs-code:'+(typeof s==='string'?s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,80):''));

// ---- limits. A try is written down first and counted afterwards, so many tries at the same moment count too.
// A try over the limit does not count itself, so waiting always helps.
async function limit(kind,who,max,seconds,message){
  const [mine]=await db.add('attempts',{kind,who,at:iso()},'id');
  const rows=await db.rows('attempts',{kind,who,at:{gt:iso(clock()-seconds*1000)}},'id','limit='+(max+1));
  if(rows.length<=max)return;
  await db.drop('attempts',{id:mine.id});
  refuse('slow-down',message||'Too many tries. Wait a few minutes and try again.',429);
}
const forgive=(kind,who)=>db.drop('attempts',{kind,who});
// Where a request comes from, scrambled with a secret and the date. The address itself is never stored.
async function visitor(request){
  const h=request.headers,ip=h.get('cf-connecting-ip')||(h.get('x-forwarded-for')||'').split(',')[0].trim()||'unknown';
  return (await sha(SECRET+'|'+iso().slice(0,10)+'|'+ip)).slice(0,32);
}
// Rows nobody needs any more. Runs once in a while, never in the way of an answer.
async function sweep(){
  const old=iso(clock()-864e5),older=iso(clock()-30*864e5);
  await Promise.all([db.drop('attempts',{at:{lt:old}}),db.drop('admin_challenges',{expires_at:{lt:old}}),db.drop('admin_sessions',{expires_at:{lt:older}}),db.drop('admin_log',{at:{lt:iso(clock()-400*864e5)}})]);
}

// ---- who is asking
const DOMAIN='@players.berbs-games.invalid';   // .invalid can never be a real address, so no mail can ever be sent
const PLAYER='id,username,username_key,name,avatar,card,created_at';
async function player(input){
  const token=input.token,again=()=>refuse('signed-out','You were signed out. Please sign in again.',401);
  if(typeof token!=='string'||token.length<20||token.length>5000)again();
  const r=await auth('GET','user',{token});
  if(!r.ok){if(r.status>=500||r.status===429)authFault(r);again()}
  if(typeof r.data.id!=='string')again();
  return await db.one('players',{id:r.data.id},PLAYER)||await mend(r.data)||again();
}
// Creating an account takes two steps. If the server stopped between them, the missing half is added here.
// Only accounts this server made itself carry the "berb" mark; nobody can put it on their own account.
async function mend(user){
  if(!isObject(user.app_metadata)||user.app_metadata.berb!==true||typeof user.email!=='string'||!user.email.endsWith(DOMAIN))return null;
  const key=user.email.slice(0,-DOMAIN.length),kept=user.app_metadata.username,username=Rules.nameKey(kept)===key?kept:key;
  await db.addNew('players',[{id:user.id,username,username_key:key,recovery_hash:await codeHash(newCode())}],'id','id');
  return db.one('players',{id:user.id},PLAYER);
}
const card=p=>({id:p.id,username:p.username,name:p.name,avatar:p.avatar,card:p.card,since:p.created_at});

// ---- website settings, with what counts when nothing was set. "ownNews" turns on when the dashboard is first used
// for announcements; from then on its list counts, even when it is empty.
const DEFAULTS={signups:true,feedback:'everyone',saving:true,featured:[],duck:'',ownNews:false};
async function settings(){
  const rows=await db.rows('site_settings',{},'key,value'),out={...DEFAULTS};
  for(const r of rows)if(has(DEFAULTS,r.key))try{const v=JSON.parse(r.value);if(typeof v===typeof DEFAULTS[r.key])out[r.key]=v}catch{}
  return out;
}

const actions=Object.create(null);

// ======== backend/src/players.js
// Accounts: signing up, getting back in, the profile, and leaving again.
// Signing in and out is done by the website with Supabase Auth directly, so its own limits per visitor keep working.
const mailOf=key=>key+DOMAIN;
const userPath=id=>'admin/users/'+encodeURIComponent(id);

actions.signup=async(input,request)=>{
  if(!(await settings()).signups)refuse('closed','New accounts are switched off right now. Your progress on this computer is safe.');
  const username=typeof input.username==='string'?input.username.trim():'',key=Rules.nameKey(username);
  const wrong=Rules.usernameProblem(username);if(wrong)refuse('username',wrong);
  const weak=Rules.passwordProblem(input.password,username);if(weak)refuse('password',weak);
  // A whole school can share one address, so the limit per address is generous.
  await limit('signup',await visitor(request),30,3600,'Too many new accounts from here. Try again in an hour.');
  await limit('signup','everyone',200,3600,'Lots of new accounts right now. Try again in an hour.');
  const taken=()=>refuse('taken','That username is already taken.');
  if(await db.one('players',{username_key:key},'id'))taken();
  const made=await auth('POST','admin/users',{secret:true,body:{email:mailOf(key),password:input.password,email_confirm:true,app_metadata:{berb:true,username}}});
  if(!made.ok){
    if(made.code==='email_exists'||made.code==='user_already_exists')taken();
    if(made.code==='weak_password')refuse('password','That password is too easy to guess. Try a few random words.');
    authFault(made);
  }
  const code=newCode(),picked=Rules.cleanName(input.name);
  const avatar=Rules.AVATARS.includes(input.avatar)?input.avatar:'duck',look=Rules.CARDS.some(c=>c.id===input.card&&!c.needs)?input.card:'midnight';
  try{await db.add('players',{id:made.data.id,username,username_key:key,name:picked.name||'',avatar,card:look,recovery_hash:await codeHash(code)})}
  catch(e){
    await auth('DELETE',userPath(made.data.id),{secret:true});   // never leave half an account behind
    if(e.db==='23505')taken();
    throw e;
  }
  return {username,code};
};

// A forgotten password. The answer is the same for a wrong code and for a name that does not exist.
actions.recover=async(input,request)=>{
  const key=Rules.nameKey(input.username),no=()=>refuse('code','That username and recovery code do not belong together.');
  const weak=Rules.passwordProblem(input.password,key);if(weak)refuse('password',weak);
  await limit('recover',await visitor(request),40,3600);
  await limit('recover',key.slice(0,40)||'none',8,3600);
  const row=await db.one('players',{username_key:key},'id,username,recovery_hash'),given=await codeHash(input.code);
  if(!row||!same(given,row.recovery_hash))no();
  const next=newCode();
  // The code is swapped first: if two people use it at the same moment, only one of them gets through.
  if(!(await db.change('players',{id:row.id,recovery_hash:given},{recovery_hash:await codeHash(next)},'id')).length)no();
  const done=await auth('PUT',userPath(row.id),{secret:true,body:{password:input.password}});
  if(!done.ok){
    await db.change('players',{id:row.id},{recovery_hash:given},'id');
    if(done.code==='weak_password'||done.code==='same_password')refuse('password','Pick a different password.');
    authFault(done);
  }
  return {username:row.username,code:next};
};

const META='slot,rev,mark,build,device,device_id,summary,doubts,saved_at';
const readList=s=>{try{const v=JSON.parse(s);return Array.isArray(v)?v:[]}catch{return []}};
const meta=r=>({slot:r.slot,rev:r.rev,mark:r.mark,build:r.build,device:r.device,deviceId:r.device_id,summary:r.summary,doubts:readList(r.doubts),at:r.saved_at});
const trophies=async id=>(await db.rows('achievements',{player:id},'id,won_at')).map(r=>({id:r.id,at:r.won_at}));
const isAdmin=async id=>!!await db.one('admins',{player:id},'player');

actions.me=async input=>{
  const me=await player(input);
  const [saves,won,admin]=await Promise.all([db.rows('saves',{player:me.id},META),trophies(me.id),isAdmin(me.id)]);
  return {player:card(me),saves:saves.map(meta),won,admin,now:iso()};
};

actions['profile.set']=async input=>{
  const me=await player(input),patch={};
  if(has(input,'name')){
    const picked=Rules.cleanName(input.name,await isAdmin(me.id));
    if(picked.error)refuse('name',picked.error);
    patch.name=picked.name;
  }
  if(has(input,'avatar')){if(!Rules.AVATARS.includes(input.avatar))refuse('avatar','There is no such picture.');patch.avatar=input.avatar}
  if(has(input,'card')){
    // Some card themes are a reward, so the server counts the achievements itself.
    if(!Rules.cardOpen(input.card,(await trophies(me.id)).length))refuse('card','That card theme is not unlocked yet.');
    patch.card=input.card;
  }
  if(!Object.keys(patch).length)return {player:card(me)};
  const [row]=await db.change('players',{id:me.id},patch,PLAYER);
  return {player:card(row)};
};

// ---- things that need the password again, even when somebody is signed in
async function checkPassword(me,password){
  await limit('password',me.id,10,900);
  const r=await auth('POST','token?grant_type=password',{body:{email:mailOf(me.username_key),password:typeof password==='string'?password.slice(0,200):''}});
  if(!r.ok){
    if(r.status===429)refuse('slow-down','Too many tries. Wait a few minutes and try again.',429);
    if(r.status>=500)authFault(r);
    refuse('password','That is not your password.');
  }
  // The check opened a new session. It is not needed, so it is closed again.
  await auth('POST','logout?scope=local',{token:r.data.access_token});
  await forgive('password',me.id);
}
actions['account.password']=async input=>{
  const me=await player(input),weak=Rules.passwordProblem(input.next,me.username_key);
  if(weak)refuse('next',weak);
  await checkPassword(me,input.password);
  const done=await auth('PUT',userPath(me.id),{secret:true,body:{password:input.next}});
  if(!done.ok){if(done.code==='weak_password'||done.code==='same_password')refuse('next','Pick a different password.');authFault(done)}
  return {};   // Supabase signs out every device when a password changes. The website signs in again by itself.
};
actions['account.code']=async input=>{
  const me=await player(input);
  await checkPassword(me,input.password);
  const code=newCode();
  await db.change('players',{id:me.id},{recovery_hash:await codeHash(code)},'id');
  return {code};
};
actions['account.export']=async input=>{
  const me=await player(input);
  await limit('export',me.id,20,3600);
  const [saves,history,won,feedback]=await Promise.all([
    db.rows('saves',{player:me.id},META+',data'),db.rows('save_history',{player:me.id},'slot,build,device,summary,why,data,saved_at','order=id.desc'),
    trophies(me.id),db.rows('feedback',{player:me.id},'kind,game,message,build,browser,state,created_at')]);
  const unpack=r=>{const {data,device_id,...rest}=r;return {...rest,items:readItems(data)}};
  return {data:{app:'berbs-games',kind:'account-data',version:1,createdAt:iso(),player:card(me),achievements:won,saves:saves.map(unpack),olderSaves:history.map(unpack),feedback}};
};
// Deletes the sign-in and with it everything that belongs to the account. The database removes the rest by itself.
// Not for the account that runs the dashboard: its password alone must never be enough to take the dashboard away.
actions['account.delete']=async input=>{
  const me=await player(input);
  if(await isAdmin(me.id))refuse('admin','This account runs the dashboard, so it cannot be deleted. Set up the dashboard with another account first.');
  await checkPassword(me,input.password);
  const done=await auth('DELETE',userPath(me.id),{secret:true});
  if(!done.ok)authFault(done);
  return {};
};

// ======== backend/src/saves.js
// Cloud saves. A save can only be replaced by somebody who has seen the newest one: every upload names the revision it
// is based on, and the database changes the row only if that is still the current one. Two computers can never
// overwrite each other without the player being asked.
const readItems=s=>{try{const v=JSON.parse(s);return isObject(v)?v:{}}catch{return {}}};
const full=r=>r?{...meta(r),items:readItems(r.data)}:null;
const slotName=input=>typeof input.slot==='string'&&has(Rules.SLOTS,input.slot)?input.slot:refuse('slot','There is no such kind of save.',400);
const wholeSave=(id,slot)=>db.one('saves',{player:id,slot},META+',data');

actions['saves.list']=async input=>{
  const me=await player(input);
  return {saves:(await db.rows('saves',{player:me.id},META)).map(meta),now:iso()};
};
// One save, or several at once when a player signs in.
actions['saves.get']=async input=>{
  const me=await player(input),slots=(Array.isArray(input.slots)?input.slots:[input.slot]).filter(s=>typeof s==='string'&&has(Rules.SLOTS,s)).slice(0,10);
  if(!slots.length)refuse('slot','There is no such kind of save.',400);
  return {saves:(await db.rows('saves',{player:me.id,slot:slots},META+',data')).map(full)};
};

// The save as the rules allow it, ready to be stored.
function pack(slot,items,input){
  const data=JSON.stringify(items);
  if(Rules.sizeOf(items)>Rules.LIMIT.slot||Object.keys(items).length>Rules.LIMIT.keys||data.length>1900000)refuse('size','This save is too big for the cloud. It stays safe on this computer.');
  return {mark:Rules.sum(items),build:line(input.build,30),device:line(input.device,60),device_id:line(input.deviceId,40),summary:line(Rules.summary(slot,items),200),
    doubts:JSON.stringify(Rules.doubts(slot,items).slice(0,8)).slice(0,1000),data,saved_at:iso()};
}
// Achievements are given here and nowhere else: from the save that was just checked and stored.
async function award(id,slot,items){
  const won=Rules.won(slot,items);
  if(!won.length)return [];
  return (await db.addNew('achievements',won.map(a=>({player:id,id:a})),'player,id','id')).map(r=>r.id);
}
const conflict=row=>refuse('conflict','Another computer saved this game in the meantime.',200,{current:full(row)});

actions['saves.put']=async input=>{
  const me=await player(input),slot=slotName(input);
  if(!(await settings()).saving)refuse('paused','Cloud saving is paused for a moment. Your progress is safe on this computer and goes up later.');
  const {items,dropped}=Rules.clean(slot,input.items),base=whole(input.base,0,2147480000);
  if(base===null)refuse('base','This save does not say what it is based on.',400);
  if(!Object.keys(items).length&&slot!=='launcher')refuse('empty','There is nothing in this save.');
  await limit('save',me.id,400,3600,'That is a lot of saving. Your progress is safe on this computer and goes up later.');
  const now=await db.one('saves',{player:me.id,slot},META);
  if(now&&Rules.newerBuild(now.build,input.build))refuse('older-game','This save was last played in a newer version of the game. Reload the page to get it.',200,{current:meta(now)});
  if(now?now.rev!==base:base!==0)conflict(await wholeSave(me.id,slot));
  // Records only ever get better, whatever is sent.
  const final=Rules.SLOTS[slot].records&&now?Rules.merge(slot,null,items,readItems((await wholeSave(me.id,slot)||{}).data)):items;
  const row=pack(slot,final,input),fresh=!now||now.mark!==row.mark;
  let saved=now;
  if(fresh||now.build!==row.build){
    // The old save has to be read before it is replaced.
    const keep=now&&fresh?await olderCopy(me.id,now,input.why==='picked'?'replaced by your choice':'older'):null;
    saved=null;
    if(now)[saved]=await db.change('saves',{player:me.id,slot,rev:base},{...row,rev:base+1},META);
    else try{[saved]=await db.add('saves',{player:me.id,slot,rev:1,...row},META)}catch(e){if(e.db!=='23505')throw e}
    // Somebody else was faster by a blink. Their save stands, and this one is asked about.
    if(!saved)conflict(await wholeSave(me.id,slot));
    if(keep)await keep();
  }
  return {save:meta(saved),won:await award(me.id,slot,final),dropped,...(row.mark!==Rules.sum(isObject(input.items)?input.items:{})?{items:final}:{})};
};

// ---- older copies
const COPY='id,slot,build,device,summary,why,size,saved_at';
const copyCard=r=>({id:r.id,slot:r.slot,build:r.build,device:r.device,summary:r.summary,why:r.why,size:r.size,at:r.saved_at});
const copies=(id,slot)=>db.rows('save_history',{player:id,slot},'id,mark,size,saved_at','order=id.desc&limit=60');
// Gives back a function that stores the copy once the new save is really in, or null when no copy is needed.
async function olderCopy(id,old,why){
  if(old.slot==='launcher')return null;   // favorites and settings have no history worth keeping
  const kept=await copies(id,old.slot);
  // While somebody plays, a save arrives every minute. One copy every ten minutes is plenty.
  if(why==='older'&&kept.length&&Date.parse(old.saved_at)-Date.parse(kept[0].saved_at)<6e5)return null;
  const row=await db.one('saves',{player:id,slot:old.slot,rev:old.rev},'data');
  return row&&(()=>storeCopy(id,{...old,data:row.data},why,kept));
}
async function storeCopy(id,old,why,kept){
  await db.add('save_history',{player:id,slot:old.slot,mark:old.mark,build:old.build,device:old.device,summary:old.summary,why,data:old.data,size:old.data.length,saved_at:old.saved_at});
  // The five newest stay, then one for each of the five days before that, as long as there is room.
  const days=new Set(),gone=[];let room=1500000-old.data.length,n=1;
  for(const k of kept){
    const day=k.saved_at.slice(0,10);room-=k.size;
    if(room>0&&(n<5||!days.has(day)&&days.size<5)){if(n>=5)days.add(day);n++}else gone.push(k.id);
  }
  if(gone.length)await db.drop('save_history',{player:id,id:gone});
}
actions['saves.history']=async input=>{
  const me=await player(input),slot=slotName(input);
  return {copies:(await db.rows('save_history',{player:me.id,slot},COPY,'order=id.desc&limit=20')).map(copyCard)};
};
// The save the player did not pick. It becomes an older copy instead of disappearing.
actions['saves.keep']=async input=>{
  const me=await player(input),slot=slotName(input);
  await limit('keep',me.id,40,3600);
  const {items}=Rules.clean(slot,input.items);
  if(!Object.keys(items).length||slot==='launcher')return {};
  const row=pack(slot,items,input),kept=await copies(me.id,slot);
  if(!kept.some(k=>k.mark===row.mark))await storeCopy(me.id,{...row,slot},'not picked',kept);
  return {};
};
actions['saves.restore']=async input=>{
  const me=await player(input),slot=slotName(input),id=whole(input.id,1,Number.MAX_SAFE_INTEGER);
  if(!(await settings()).saving)refuse('paused','Cloud saving is paused for a moment. Try again later.');
  await limit('save',me.id,400,3600);
  const [copy,now]=await Promise.all([id?db.one('save_history',{id,player:me.id,slot},'slot,build,data'):null,wholeSave(me.id,slot)]);
  if(!copy)refuse('gone','That older version is no longer there.');
  if(!now||now.rev!==input.base)conflict(now);
  const items=readItems(copy.data),keep=await olderCopy(me.id,now,'before going back');
  const [saved]=await db.change('saves',{player:me.id,slot,rev:now.rev},{...pack(slot,items,{...input,build:copy.build}),rev:now.rev+1},META);
  if(!saved)conflict(await wholeSave(me.id,slot));
  if(keep)await keep();
  return {save:meta(saved),items};
};

// ======== backend/src/public.js
// What everybody may read (announcements, game status, changelog, settings) and what everybody may send (feedback).

const NEWS_COLUMNS='id,type,icon,title,message,link_label,link_to,publish_at,expires_at,dismissible,draft,created_at,updated_at';
// The same shape as content/announcements.json, so the website treats both the same way.
const newsCard=r=>({id:r.id,type:r.type,icon:r.icon||undefined,title:r.title||undefined,message:r.message,publishAt:r.publish_at,expiresAt:r.expires_at,dismissible:r.dismissible,
  link:r.link_to&&r.link_label?{label:r.link_label,to:r.link_to}:undefined});
const UPDATE_COLUMNS='id,game,title,version,build,day,body';
const PARTS=['added','changed','fixed','known'];
const updateCard=r=>{
  const body=readItems(r.body);
  return {id:r.id,game:r.game,title:r.title,version:r.version,build:r.build,date:r.day,...Object.fromEntries(PARTS.map(k=>[k,Array.isArray(body[k])?body[k].filter(t=>typeof t==='string'):[]]))};
};
const gameCard=r=>({game:r.game,status:r.status||'',access:r.access,note:r.note});

let page=null;   // everybody asks for the same thing, so the answer is kept for a few seconds
actions.content=async()=>{
  const now=clock();
  if(page&&now>=page.at&&now-page.at<(options.keepPage??10000))return page.value;
  const [news,games,updates,site]=await Promise.all([db.rows('announcements',{draft:false},NEWS_COLUMNS,'order=created_at.desc&limit=200'),
    db.rows('game_settings',{},'game,status,access,note'),db.rows('game_updates',{},UPDATE_COLUMNS,'order=day.desc&limit=200'),settings()]);
  const {ownNews,...open}=site;
  const value={
    // null means: the dashboard was never used for announcements, so the website keeps using its own file.
    // What is scheduled for later stays here until its time has come.
    announcements:ownNews?news.map(newsCard).filter(n=>Logic.newsState(n,now)!=='scheduled'):null,
    games:games.map(gameCard),updates:updates.map(updateCard),settings:open,now:iso(now)
  };
  page={at:now,value};
  return value;
};

actions.feedback=async(input,request)=>{
  const site=await settings(),me=input.token?await player(input):null;
  if(site.feedback==='off')refuse('closed','The feedback box is closed right now.');
  if(site.feedback==='accounts'&&!me)refuse('accounts','Sign in to send feedback.');
  // The website makes up the ticket, so a message that arrives twice is stored once.
  const ticket=typeof input.ticket==='string'&&/^[\w-]{16,60}$/.test(input.ticket)?input.ticket:hex(bytes(12));
  if(await db.one('feedback',{ticket},'id'))return {};
  const message=tidy(input.message,2000),full='That is plenty for one day. Thank you! Send more tomorrow.';
  if(message.length<5)refuse('message','Write a little more, so it can be understood.');
  if(!Rules.FEEDBACK.includes(input.kind))refuse('kind','Pick what this is about.');
  if(me)await limit('feedback',me.id,15,86400,full);
  else{
    await limit('feedback',await visitor(request),20,86400,full);
    await limit('feedback','guests',150,86400,'The box is full for today. Please try again tomorrow.');
  }
  await db.addNew('feedback',[{ticket,player:me?me.id:null,kind:input.kind,game:line(input.game,31).replace(/[^a-z0-9-]/g,''),message,build:line(input.build,60),browser:line(input.browser,120)}],'ticket','id');
  return {};
};

// ======== backend/src/admin.js
// The dashboard. Opening it takes three things at the same moment: the admin's own account, its PIN, and a signature
// made with the key file from the USB drive. The page that shows the dashboard has no power of its own. Every action in
// here asks again: which account is this, is it the admin, and is its dashboard session still open?
const PIN_ROUNDS=210000,IDLE=30*60e3,LONGEST=8*36e5,ANSWER_TIME=2*60e3;

async function pinHash(pin,salt,rounds){
  const key=await crypto.subtle.importKey('raw',utf8(typeof pin==='string'?pin.slice(0,40):''),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:rounds},key,256));
}
async function newPin(pin){
  if(typeof pin!=='string'||!/^\d{6,12}$/.test(pin))refuse('pin','A PIN is 6 to 12 digits.');
  if(/^(\d)\1+$/.test(pin)||'01234567890123456789'.includes(pin)||'98765432109876543210'.includes(pin))refuse('pin','That PIN is too easy to guess.');
  const salt=hex(bytes(16));
  return {pin_salt:salt,pin_hash:await pinHash(pin,salt,PIN_ROUNDS),pin_rounds:PIN_ROUNDS,updated_at:iso()};
}

// ---- keys. The server only ever sees the public half, which can check a signature but never make one.
const importKey=jwk=>crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
async function readKey(k){
  const no=()=>refuse('key','That is not a working admin key.');
  if(!isObject(k)||typeof k.id!=='string'||!/^[a-z0-9]{12,40}$/.test(k.id)||!isObject(k.publicKey))no();
  const {x,y}=k.publicKey,part=/^[A-Za-z0-9_-]{43}$/;
  if(typeof x!=='string'||typeof y!=='string'||!part.test(x)||!part.test(y))no();
  const jwk={kty:'EC',crv:'P-256',x,y};
  try{await importKey(jwk)}catch{no()}
  return {id:k.id,label:line(k.label,60)||'Admin key',public_key:JSON.stringify(jwk)};
}
async function signed(row,message,signature){
  if(typeof signature!=='string'||!/^[A-Za-z0-9+/]{86}==$/.test(signature))return false;
  try{return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},await importKey(JSON.parse(row.public_key)),Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),utf8(message))}catch{return false}
}
// Browsers repeat a request by themselves when a connection breaks, and then it arrives here twice. So the page makes up
// the id of everything new (keys, announcements, changelog entries), and the second time nothing new is made.
// A key that was switched off stays off for good.
async function addKey(me,key){
  const [made]=await db.addNew('admin_keys',[{player:me.id,...key}],'id','id');
  if(made)return true;
  const old=await db.one('admin_keys',{id:key.id,player:me.id,revoked_at:null},'public_key');
  if(!old||old.public_key!==key.public_key)refuse('key','This key was used before. Make a new one.');
  return false;
}
// Answers with the stored row, and whether it is a new one. No row means that an old entry is not there any more.
async function keepEntry(table,id,isNew,row,columns){
  const [made]=isNew?await db.addNew(table,[{id,...row}],'id',columns):[];
  return made?{row:made,made:true}:{row:(await db.change(table,{id},row,columns))[0]||null,made:false};
}

async function newCodes(me){
  const codes=Array.from({length:8},()=>newCode());
  await db.drop('admin_codes',{player:me.id});
  await db.add('admin_codes',await Promise.all(codes.map(async c=>({player:me.id,code_hash:await codeHash(c)}))));
  return codes;
}
const note=(me,action,detail='')=>db.add('admin_log',{who:me.username,action,detail:line(detail,300),at:iso()});
async function openSession(me,keyId,how){
  const token=hex(bytes(32)),now=clock();
  await db.add('admin_sessions',{token_hash:await sha(token),player:me.id,key_id:keyId,how,started_at:iso(now),last_seen_at:iso(now),expires_at:iso(now+LONGEST)});
  return {admin:token,until:iso(now+LONGEST),idleMinutes:IDLE/6e4,how};
}

// ---- first set-up, and the last way back in. It needs a code that only somebody with access to the Supabase project
// can set (the secret called ADMIN_SETUP_CODE). A code works once. Everything that opened the dashboard before stops working.
actions['admin.setup']=async input=>{
  const me=await player(input),want=(env('ADMIN_SETUP_CODE')||'').trim();
  const no=()=>refuse('setup-code','That set-up code does not work. Each code works once and needs at least 16 characters.');
  await limit('setup','everyone',10,3600);
  const hash=await sha('berbs-setup:'+want),given=await sha('berbs-setup:'+(typeof input.code==='string'?input.code.trim():''));
  if(want.length<16||!same(hash,given))no();
  const pin=await newPin(input.pin),key=await readKey(input.key);
  // Written down first. The database takes every code only once, so the same one can never be used twice.
  try{await db.add('admin_setups',{code_hash:hash,used_at:iso()})}catch(e){if(e.db==='23505')no();throw e}
  await db.drop('admins',{pin_rounds:{gt:0}});   // the old admin with all keys, codes and sessions
  await db.add('admins',{player:me.id,...pin});
  await addKey(me,key);
  const codes=await newCodes(me);
  await note(me,'set up','Key: '+key.label);
  return {codes,...await openSession(me,key.id,'setup')};
};

actions['admin.challenge']=async input=>{
  const me=await player(input);
  if(!await isAdmin(me.id))refuse('not-admin','This account cannot open the dashboard.',403);
  await limit('challenge',me.id,40,900);
  const id=hex(bytes(12)),nonce=hex(bytes(32));
  await db.add('admin_challenges',{id,player:me.id,nonce,expires_at:iso(clock()+ANSWER_TIME)});
  return {id,nonce,player:me.id};
};
const toSign=(c,me)=>'berbs-admin-unlock|'+c.id+'|'+c.nonce+'|'+me.id;

actions['admin.unlock']=async input=>{
  const me=await player(input),admin=await db.one('admins',{player:me.id},'pin_salt,pin_hash,pin_rounds');
  if(!admin)refuse('not-admin','This account cannot open the dashboard.',403);
  await limit('unlock',me.id,5,900,'Too many tries. Wait 15 minutes and try again.');
  // Everything is checked before anything is said, and the answer never tells which part was wrong.
  const [asked]=typeof input.challenge==='string'?await db.change('admin_challenges',{id:input.challenge,player:me.id,used:false,expires_at:{gt:iso()}},{used:true},'id,nonce'):[];
  const pinFits=same(await pinHash(input.pin,admin.pin_salt,admin.pin_rounds),admin.pin_hash);
  let how='',key=null;
  if(typeof input.recovery==='string'){
    if(asked&&pinFits&&(await db.change('admin_codes',{player:me.id,code_hash:await codeHash(input.recovery),used_at:null},{used_at:iso()},'id')).length)how='code';
  }else if(asked&&typeof input.key==='string'){
    key=await db.one('admin_keys',{id:input.key,player:me.id,revoked_at:null},'id,label,public_key');
    if(key&&await signed(key,toSign(asked,me),input.signature)&&pinFits)how='key';
  }
  if(!how){
    await note(me,'unlock refused',typeof input.recovery==='string'?'With a recovery code':'With a key file');
    refuse('unlock',typeof input.recovery==='string'?'That did not work. Check your PIN and your recovery code.':'That did not work. Check your PIN and your key file.');
  }
  await forgive('unlock',me.id);
  if(key)await db.change('admin_keys',{id:key.id},{last_used_at:iso()},'id');
  await note(me,'unlocked',key?'Key: '+key.label:'With a recovery code');
  return openSession(me,key?key.id:null,how);
};

// ---- the guard in front of everything below
async function boss(input){
  const out=()=>refuse('locked','The dashboard is locked. Open it again with your PIN and key.',401),me=await player(input);
  if(typeof input.admin!=='string'||!/^[0-9a-f]{64}$/.test(input.admin))out();
  const now=clock(),s=await db.one('admin_sessions',{token_hash:await sha(input.admin),player:me.id,ended_at:null},'token_hash,key_id,how,last_seen_at,expires_at');
  if(!s||Date.parse(s.expires_at)<=now||Date.parse(s.last_seen_at)+IDLE<=now)out();
  if(s.key_id&&!await db.one('admin_keys',{id:s.key_id,player:me.id,revoked_at:null},'id'))out();
  if(now-Date.parse(s.last_seen_at)>2e4)await db.change('admin_sessions',{token_hash:s.token_hash,ended_at:null},{last_seen_at:iso(now)},'how');
  return {me,s};
}
// Somebody who finds an open dashboard must not be able to let themselves in for good, so these ask for the PIN again.
// Answers false when the PIN is "next" already, because the same request came through once before.
async function pinAgain(me,pin,next){
  await limit('unlock',me.id,5,900,'Too many tries. Wait 15 minutes and try again.');
  const a=await db.one('admins',{player:me.id},'pin_salt,pin_hash,pin_rounds'),fits=async p=>!!a&&same(await pinHash(p,a.pin_salt,a.pin_rounds),a.pin_hash);
  const right=await fits(pin);
  if(!right&&!(typeof next==='string'&&await fits(next)))refuse('pin','That is not your PIN.');
  await forgive('unlock',me.id);
  return right;
}

actions['admin.lock']=async input=>{
  const {me,s}=await boss(input);
  await db.change('admin_sessions',{token_hash:s.token_hash},{ended_at:iso()},'how');
  await note(me,'locked');
  return {};
};

const newsRow=r=>({...newsCard(r),draft:r.draft,updatedAt:r.updated_at});
actions['admin.data']=async input=>{
  const {me,s}=await boss(input),week=iso(clock()-7*864e5);
  const [news,games,updates,site,keys,sessions,codes,players,fresh,box]=await Promise.all([
    db.rows('announcements',{},NEWS_COLUMNS,'order=created_at.desc&limit=300'),db.rows('game_settings',{},'game,status,access,note'),
    db.rows('game_updates',{},UPDATE_COLUMNS,'order=day.desc&limit=300'),settings(),
    db.rows('admin_keys',{player:me.id},'id,label,created_at,last_used_at,revoked_at','order=created_at.desc&limit=50'),
    db.rows('admin_sessions',{player:me.id,ended_at:null,expires_at:{gt:iso()},last_seen_at:{gt:iso(clock()-IDLE)}},'token_hash,how,started_at,last_seen_at','order=started_at.desc&limit=20'),
    db.count('admin_codes',{player:me.id,used_at:null},'id'),db.count('players',{},'id'),db.count('players',{created_at:{gt:week}},'id'),db.count('feedback',{state:'new'},'id')]);
  return {
    news:news.map(newsRow),games:games.map(gameCard),updates:updates.map(updateCard),settings:site,codes,
    keys:keys.map(k=>({id:k.id,label:k.label,createdAt:k.created_at,usedAt:k.last_used_at,revokedAt:k.revoked_at,current:k.id===s.key_id})),
    sessions:sessions.map(x=>({how:x.how,startedAt:x.started_at,seenAt:x.last_seen_at,current:x.token_hash===s.token_hash})),
    counts:{players,newPlayers:fresh,newFeedback:box},session:{how:s.how,until:s.expires_at},username:me.username,now:iso()
  };
};

// ---- announcements
const when=(v,label)=>{if(v==null||v==='')return null;const t=typeof v==='string'?Date.parse(v):NaN;if(!Number.isFinite(t)||t<0||t>4102444800000)refuse('news',label+' is not a date.');return iso(t)};
function readNews(n){
  const wrong=m=>refuse('news',m);
  if(!isObject(n))wrong('There is nothing to save.');
  if(typeof n.type!=='string'||!has(Logic.NEWS,n.type))wrong('Pick a color.');
  const message=line(n.message,1000),title=line(n.title,200),link=isObject(n.link)?n.link:{},to=line(link.to,400),label=line(link.label,100),icon=line(n.icon,20);
  if(!message)wrong('Write a message.');
  if(message.length>400)wrong('The message can have 400 characters at most.');
  if(title.length>80)wrong('The title can have 80 characters at most.');
  if(icon&&!Rules.NEWS_ICONS.includes(icon))wrong('There is no such icon.');
  if(to&&!Logic.safeLink(to)||to.length>300)wrong('A link starts with https:// or goes to a page of this website, like #/games.');
  if(to&&!label||label.length>40)wrong('Give the link a short text to click on.');
  const publish_at=when(n.publishAt,'The start'),expires_at=when(n.expiresAt,'The end');
  if(expires_at&&publish_at&&expires_at<=publish_at)wrong('It has to end after it starts.');
  return {type:n.type,icon,title,message,link_label:to?label:'',link_to:to,publish_at,expires_at,dismissible:n.dismissible!==false,draft:n.draft===true};
}
const goodId=s=>typeof s==='string'&&/^[A-Za-z0-9_.-]{1,80}$/.test(s);
const mayPick=(n,what)=>goodId(n.id)?n.id:refuse(what,'That entry has no proper id.',400);
// Anything saved in the dashboard shows up on the website right away on this server, and within seconds everywhere.
const changed=()=>{page=null};
async function dashboardNews(){await db.put('site_settings',{key:'ownNews',value:'true',updated_at:iso()},'key');changed()}

actions['admin.news.save']=async input=>{
  const {me}=await boss(input),row={...readNews(input.news),updated_at:iso()},id=mayPick(input.news,'news');
  if(!row.draft&&row.expires_at&&Date.parse(row.expires_at)<=clock())refuse('news','That end is already over. Pick a later one.');
  const saved=await keepEntry('announcements',id,input.add===true,row,NEWS_COLUMNS);
  if(!saved.row)refuse('news','That announcement is gone. Save it as a new one.');
  await dashboardNews();
  await note(me,saved.made?'announcement added':'announcement changed',(row.draft?'Draft: ':'')+(row.title||row.message));
  return {news:newsRow(saved.row)};
};
// Copies the announcements of the website's own file into the dashboard, with the same ids, so whoever hid one keeps it hidden.
actions['admin.news.copy']=async input=>{
  const {me}=await boss(input),list=(Array.isArray(input.list)?input.list:[]).slice(0,60).map(n=>({id:mayPick(isObject(n)?n:{},'news'),...readNews(n)}));
  const added=list.length?await db.addNew('announcements',list.map(r=>({...r,created_at:r.publish_at||iso(),updated_at:iso()})),'id','id'):[];
  await dashboardNews();
  await note(me,'announcements copied from the website',String(added.length));
  return {added:added.length};
};
actions['admin.news.end']=async input=>{
  const {me}=await boss(input),id=mayPick(input,'news'),row=await db.one('announcements',{id},'title,message,publish_at');
  if(!row)refuse('news','That announcement is gone.');
  // One that has not started yet goes back to the drafts instead.
  const early=row.publish_at&&Date.parse(row.publish_at)>=clock()-1000;
  const [saved]=await db.change('announcements',{id},early?{draft:true,updated_at:iso()}:{expires_at:iso(),updated_at:iso()},NEWS_COLUMNS);
  changed();await note(me,'announcement ended',row.title||row.message);
  return {news:newsRow(saved)};
};
actions['admin.news.delete']=async input=>{
  const {me}=await boss(input),id=mayPick(input,'news'),row=await db.one('announcements',{id},'title,message');
  await db.drop('announcements',{id});changed();
  if(row)await note(me,'announcement deleted',row.title||row.message);
  return {};
};

// ---- games: status, who may play a beta, and a short note on the card
const goodGame=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,30}$/.test(s)?s:refuse('game','There is no such game.',400);
actions['admin.game.set']=async input=>{
  const {me}=await boss(input),game=goodGame(input.game),status=input.status||null,access=input.access||'everyone';
  if(status&&!has(Logic.STATUS,status))refuse('game','There is no such status.');
  if(!['everyone','accounts','closed'].includes(access))refuse('game','Pick who can play.');
  const text=line(input.note,300);if(text.length>140)refuse('game','The note can have 140 characters at most.');
  if(!status&&access==='everyone'&&!text)await db.drop('game_settings',{game});
  else await db.put('game_settings',{game,status,access,note:text,updated_at:iso()},'game');
  changed();await note(me,'game changed',game+': '+(status?Logic.STATUS[status].label:'normal status')+', '+access+(text?', '+text:''));
  return {game:{game,status:status||'',access,note:text}};
};

// ---- changelog
actions['admin.update.save']=async input=>{
  const {me}=await boss(input),u=isObject(input.update)?input.update:{},wrong=m=>refuse('update',m);
  const title=line(u.title,200),day=typeof u.date==='string'?u.date:'',body={};
  if(!title||title.length>100)wrong('Give it a title with 100 characters at most.');
  if(!Number.isFinite(Logic.day(day))||new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)wrong('Pick a real date.');
  for(const k of PARTS){
    const list=(Array.isArray(u[k])?u[k]:[]).map(t=>line(t,400)).filter(Boolean);
    if(list.length>40||list.some(t=>t.length>300))wrong('Use 40 lines at most, each with 300 characters at most.');
    body[k]=list;
  }
  if(!PARTS.some(k=>body[k].length))wrong('Write at least one line about what changed.');
  const row={game:goodGame(u.game),title,version:line(u.version,20),build:line(u.build,30),day,body:JSON.stringify(body),updated_at:iso()};
  const saved=await keepEntry('game_updates',mayPick(u,'update'),input.add===true,row,UPDATE_COLUMNS);
  if(!saved.row)wrong('That entry is gone. Save it as a new one.');
  changed();await note(me,saved.made?'changelog added':'changelog changed',title);
  return {update:updateCard(saved.row)};
};
actions['admin.update.delete']=async input=>{
  const {me}=await boss(input),id=mayPick(input,'update'),row=await db.one('game_updates',{id},'title');
  await db.drop('game_updates',{id});changed();
  if(row)await note(me,'changelog deleted',row.title);
  return {};
};

// ---- website settings
actions['admin.settings.set']=async input=>{
  const {me}=await boss(input),s=isObject(input.settings)?input.settings:{},next={};
  for(const k of ['signups','saving'])if(has(s,k))next[k]=s[k]===true;
  if(has(s,'feedback'))next.feedback=['everyone','accounts','off'].includes(s.feedback)?s.feedback:refuse('settings','Pick who can send feedback.');
  if(has(s,'featured'))next.featured=[...new Set((Array.isArray(s.featured)?s.featured:[]).map(goodGame))].slice(0,6);
  if(has(s,'duck')){next.duck=line(s.duck,300);if(next.duck.length>120)refuse('settings','The duck can say 120 characters at most.')}
  if(!Object.keys(next).length)refuse('settings','There is nothing to save.');
  await db.put('site_settings',Object.entries(next).map(([key,v])=>({key,value:JSON.stringify(v),updated_at:iso()})),'key');
  changed();await note(me,'settings changed',Object.entries(next).map(([k,v])=>k+': '+(Array.isArray(v)?v.join(' ')||'none':v===''?'none':v)).join(', '));
  return {settings:await settings()};
};

// ---- feedback
const STATES=['new','seen','done'];
actions['admin.feedback']=async input=>{
  await boss(input);
  const rows=await db.rows('feedback',STATES.includes(input.state)?{state:input.state}:{},'id,player,kind,game,message,build,browser,state,created_at','order=id.desc&limit=100');
  const ids=[...new Set(rows.map(r=>r.player).filter(Boolean))],names=new Map(ids.length?(await db.rows('players',{id:ids},'id,username')).map(p=>[p.id,p.username]):[]);
  return {feedback:rows.map(r=>({id:r.id,from:names.get(r.player)||'',kind:r.kind,game:r.game,message:r.message,build:r.build,browser:r.browser,state:r.state,at:r.created_at}))};
};
actions['admin.feedback.set']=async input=>{
  await boss(input);
  const id=whole(input.id,1,Number.MAX_SAFE_INTEGER);
  if(!id||!STATES.includes(input.state))refuse('feedback','That does not work.',400);
  if(!(await db.change('feedback',{id},{state:input.state},'id')).length)refuse('feedback','That message is gone.');
  return {};
};
actions['admin.feedback.delete']=async input=>{
  const {me}=await boss(input),id=whole(input.id,1,Number.MAX_SAFE_INTEGER);
  if(!id)refuse('feedback','That does not work.',400);
  await db.drop('feedback',{id});await note(me,'feedback deleted','Number '+id);
  return {};
};

// ---- keys, codes, PIN and sessions
actions['admin.key.add']=async input=>{
  const {me}=await boss(input),key=await readKey(input.key);
  await pinAgain(me,input.pin);
  const have=await db.rows('admin_keys',{player:me.id,revoked_at:null},'id');
  if(have.length>=5&&!have.some(k=>k.id===key.id))refuse('key','Five keys are plenty. Switch an old one off first.');
  if(await addKey(me,key))await note(me,'key added',key.label);
  return {};
};
actions['admin.key.revoke']=async input=>{
  const {me,s}=await boss(input),id=typeof input.id==='string'?input.id.slice(0,60):'';
  const [gone]=await db.change('admin_keys',{id,player:me.id,revoked_at:null},{revoked_at:iso()},'id,label');
  if(!gone&&!await db.one('admin_keys',{id,player:me.id},'id'))refuse('key','There is no such key.');
  await db.change('admin_sessions',{key_id:id,ended_at:null},{ended_at:iso()},'how');
  if(gone)await note(me,'key switched off',gone.label);
  return {locked:s.key_id===id};
};
actions['admin.codes.new']=async input=>{
  const {me}=await boss(input);
  await pinAgain(me,input.pin);
  const codes=await newCodes(me);await note(me,'new recovery codes');
  return {codes};
};
actions['admin.pin.set']=async input=>{
  const {me,s}=await boss(input),next=await newPin(input.next),fresh=await pinAgain(me,input.pin,input.next);
  if(fresh)await db.change('admins',{player:me.id},next,'player');
  await db.change('admin_sessions',{player:me.id,ended_at:null,token_hash:{neq:s.token_hash}},{ended_at:iso()},'how');
  if(fresh)await note(me,'PIN changed');
  return {};
};
actions['admin.sessions.end']=async input=>{
  const {me,s}=await boss(input);
  const ended=await db.change('admin_sessions',{player:me.id,ended_at:null,token_hash:{neq:s.token_hash}},{ended_at:iso()},'how');
  await note(me,'other sessions ended',String(ended.length));
  return {};
};
// For a player who lost both password and recovery code. The admin passes the new code on; nobody ever sees a password.
actions['admin.player.code']=async input=>{
  const {me}=await boss(input),key=Rules.nameKey(input.username);
  await pinAgain(me,input.pin);
  const code=newCode(),[row]=key?await db.change('players',{username_key:key},{recovery_hash:await codeHash(code)},'username'):[];
  if(!row)refuse('player','There is no player with that username.');
  await note(me,'new recovery code for a player',row.username);
  return {username:row.username,code};
};
actions['admin.log']=async input=>{
  await boss(input);
  return {log:(await db.rows('admin_log',{},'id,who,action,detail,at','order=id.desc&limit=200')).map(r=>({who:r.who,action:r.action,detail:r.detail,at:r.at}))};
};

// ======== backend/src/serve.js
// The front door. Every request is a POST with {"action":"...", ...}. Tokens travel inside the request, never in the
// address and never as cookies, so another website cannot use somebody's session.
const HEADERS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, GET, OPTIONS','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400',
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const answer=(status,body)=>new Response(JSON.stringify(body),{status,headers:HEADERS});
const LARGEST=6e6;

// Opening the function's address in a browser shows whether the set-up worked. It tells nothing else.
async function health(){
  let database='missing: run backend/schema.sql in the SQL Editor';
  if(!PROJECT||!SECRET)database='no key: this function has to run inside a Supabase project';
  else try{if(await db.one('site_settings',{key:'schema'},'value'))database='ready'}
  // No such table, or no right to read it: the script was not run yet. Anything else is a different problem.
  catch(e){console.error(e.message);if(!['PGRST205','42P01','42501'].includes(e.db))database='no answer ('+(e.db||'no connection')+'). Is the Data API switched on? In Supabase: Integrations, Data API'}
  return answer(200,{ok:database==='ready',app:'berbs-games',version:VERSION,database,adminSetup:(env('ADMIN_SETUP_CODE')||'').trim().length>=16?'a set-up code is set':'no set-up code'});
}

return async function handle(request){
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:HEADERS});
  if(request.method==='GET')return health();
  if(request.method!=='POST')return answer(405,{ok:false,code:'method',message:'This does not work.'});
  let input;
  try{
    if(Number(request.headers.get('content-length')||0)>LARGEST)throw new RangeError();
    const text=await request.text();
    if(text.length>LARGEST)throw new RangeError();
    input=JSON.parse(text);
  }catch(e){return e instanceof RangeError?answer(413,{ok:false,code:'size',message:'That is too much at once.'}):answer(400,{ok:false,code:'request',message:'This request cannot be read.'})}
  const action=isObject(input)&&typeof input.action==='string'?actions[input.action]:null;
  if(!action)return answer(400,{ok:false,code:'action',message:'The server does not know how to do that. The website may be newer than the server.'});
  try{
    const result=await action(input,request);
    if((options.random||Math.random)()<0.005)await sweep().catch(e=>console.error(e.message));
    return answer(200,{ok:true,...result});
  }catch(e){
    if(e instanceof Refusal)return answer(e.status,{ok:false,code:e.code,message:e.message,...e.extra});
    // What went wrong goes to the log only. It never contains passwords, tokens or saves.
    console.error(input.action+': '+(e&&e.message||e));
    return answer(500,{ok:false,code:'server',message:'Something went wrong on the server. Nothing was lost. Try again in a moment.'});
  }
};

}

if(typeof Deno!=='undefined'&&Deno.serve)Deno.serve(createApi({env:name=>Deno.env.get(name)}));
