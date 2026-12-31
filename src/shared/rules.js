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
