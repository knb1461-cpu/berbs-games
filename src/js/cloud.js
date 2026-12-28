// Cloud saves: keeps the saves in this browser and the ones in the account the same.
//
// For each kind of save (a "slot") this browser knows which cloud version its copy came from. That is enough to tell
// whether this computer changed it, another one did, or both did. Only "both" needs thought: small things such as
// records and favorites are put together (Rules.merge), and for the two big games the player picks one. The other one is
// not thrown away, it becomes an older copy in the account.
//
// The save of an open game is never replaced. The games keep everything in memory and would write over it.
const Cloud=(()=>{
  const whole=slot=>Rules.SLOTS[slot].whole===true;
  // The version that wrote a save. An older version of a game must never replace the save of a newer one.
  function buildOf(slot){const ids=Rules.SLOTS[slot].games,g=ids.length===1?gameById(ids[0]):null;return g&&g.build||UPDATES.launcher.build}
  // Enough to tell two computers apart in the list of saves, and no more than that.
  const DEVICE=(()=>{
    const u=navigator.userAgent;
    return /CrOS/.test(u)?'Chromebook':/Windows/.test(u)?'Windows PC':/iPad/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?(/Mobile/.test(u)?'Android phone':'Android tablet'):/Mac OS X/.test(u)?'Mac':/Linux/.test(u)?'Linux PC':'Computer';
  })();
  function deviceId(){
    let id=Store.get('device');
    if(typeof id!=='string'||!id){id=TAB_ID+Math.random().toString(36).slice(2,10);try{Store.set('device',id)}catch{}}
    return id;
  }
  const stamp=slot=>({build:buildOf(slot),device:DEVICE,deviceId:deviceId()});

  const on=()=>{const s=Api.session(),b=Store.book();return Api.on&&!!(s&&s.refresh&&b&&b.uid===s.uid)};
  const me=()=>{const m=Store.get('me'),b=Store.book();return Rules.isObject(m)&&b&&m.uid===b.uid?m:null};
  function remember(patch){const b=Store.book();if(b)try{Store.set('me',{...(me()||{uid:b.uid,won:[],saves:[]}),...patch})}catch{}}
  const metaOf=slot=>{const m=me();return m&&Array.isArray(m.saves)&&m.saves.find(x=>x.slot===slot)||null};
  const keepMeta=save=>{const m=me();if(m)remember({saves:[...(m.saves||[]).filter(x=>x.slot!==save.slot),save]})};

  // ---- what the page can show
  // each slot: same, clash, newer, later (a game is open), size, room, empty, waits (the server does not know it yet)
  const state={},dirty=new Set(),flying=new Set(),moved=new Set();
  let trouble='',lastGood=0,working=0,warned='';
  let onChange=()=>{};
  const unsent=()=>on()||Store.book()?Rules.SLOT_IDS.filter(slot=>{const k=Store.known(slot),mine=Store.slot(slot);return Object.keys(mine).length>0&&(!k||k.sum!==Rules.sum(mine))&&(k||(whole(slot)?state[slot]!=='empty':Rules.hasProgress(slot,mine)))}):[];

  function cheer(won){
    const m=me();if(!Array.isArray(won)||!won.length||!m)return;
    const at=new Date().toISOString(),had=new Set((m.won||[]).map(w=>w.id)),fresh=won.filter(id=>!had.has(id));
    if(!fresh.length)return;
    remember({won:[...(m.won||[]),...fresh.map(id=>({id,at}))]});
    const a=Rules.ACHIEVEMENTS.find(a=>a.id===fresh[0]);
    tell(fresh.length>1?fresh.length+' achievements unlocked. They are on your profile.':'Achievement unlocked: '+(a?a.title:'something new'),4200);
  }

  // ---- one slot
  // theirs is what the cloud has: {rev, mark, build, …}, with or without the items, or null when it has nothing.
  async function settle(slot,theirs,busy,job,tries=0){
    const mine=Store.slot(slot),sum=Rules.sum(mine),have=Object.keys(mine).length>0;
    let known=Store.known(slot);
    // An upload whose answer got lost on the way: the version in the cloud is this computer's own.
    if(theirs&&known&&theirs.rev!==known.rev&&Array.isArray(known.sent)&&known.sent.includes(theirs.mark)){
      Store.note(slot,{rev:theirs.rev,sum:theirs.mark,base:known.sent[0]===theirs.mark?known.trial:undefined,sent:[],trial:undefined,why:undefined});
      known=Store.known(slot);
    }
    if(!theirs)return have&&(whole(slot)||slot==='launcher'||Rules.hasProgress(slot,mine))?push(slot,mine,0,busy,job,tries):'empty';
    if(theirs.mark===sum){
      if(!known||known.rev!==theirs.rev||known.sum!==sum)Store.note(slot,{rev:theirs.rev,sum,base:whole(slot)?undefined:mine,sent:[],trial:undefined,why:undefined});
      return 'same';
    }
    const here=have&&(!known||known.sum!==sum),there=!known||known.rev!==theirs.rev;
    if(have&&!there)return push(slot,mine,theirs.rev,busy,job,tries);
    if(busy)return 'later';
    if(Rules.newerBuild(theirs.build,buildOf(slot)))return 'newer';
    const full=theirs.items?theirs:(await Api.ask('saves.get',{slot})).saves[0]||null;
    if(!full)return tries<3?settle(slot,null,busy,job,tries+1):'later';
    if(full.rev!==theirs.rev)return tries<3?settle(slot,full,busy,job,tries+1):'later';   // it changed again just now
    // Nothing of its own on this computer: take the cloud's copy. If the cloud only has a game that was opened once,
    // it is the other way round. Nobody needs to be asked about either.
    if(!here||!known&&!Rules.hasProgress(slot,mine))return place(slot,full.items,sum,full,job);
    if(!known&&whole(slot)&&!Rules.hasProgress(slot,full.items))return push(slot,mine,full.rev,busy,job,tries);
    const both=Rules.merge(slot,known&&known.base||null,mine,full.items);
    if(!both)return 'clash';
    const done=await place(slot,both,sum,full,job);
    return done!=='same'||Rules.sum(both)===full.mark?done:push(slot,both,full.rev,busy,job,tries);
  }
  async function push(slot,items,base,busy,job,tries=0){
    const sum=Rules.sum(items),known=Store.known(slot)||{};
    if(Rules.sizeOf(items)>Rules.LIMIT.slot)return 'size';
    // Written down before it is sent, so an answer that never arrives cannot turn into a false "two different saves".
    Store.note(slot,{sent:[sum,...(known.sent||[]).filter(x=>x!==sum)].slice(0,4),trial:whole(slot)?undefined:items});
    let r;
    try{r=await Api.ask('saves.put',{slot,items,base,...stamp(slot),...(known.why?{why:known.why}:{})},{timeout:25000})}
    catch(e){
      if(e.code==='conflict'&&tries<3)return settle(slot,e.more.current||null,busy,job,tries+1);
      if(e.code==='older-game')return 'newer';
      if(e.code==='size'||e.code==='empty')return e.code;
      // This page has a game that the server has never heard of, because its new version is not online yet. That save
      // stays here for now, and all the others go on.
      if(e.code==='slot')return 'waits';
      throw e;
    }
    landed(slot,items,r);
    // The server knew a better record than the one that was sent, so this browser gets it too.
    if(r.items&&!busy)await place(slot,r.items,sum,{...r.save,items:r.items},job);
    return 'same';
  }
  function landed(slot,items,r){
    Store.note(slot,{rev:r.save.rev,sum:r.save.mark,base:whole(slot)?undefined:r.items||items,sent:[],trial:undefined,why:undefined});
    if(running&&Rules.slotOfGame(running)===slot)lastSent=Date.now();
    keepMeta(r.save);cheer(r.won);
  }
  // A game that is about to start holds its own turn. "Back to the games" gives that back, and from then on its save
  // must not be touched for it any more.
  const stillMine=held=>!held||running===held;
  // Writes a save into this browser, but only while none of its games is open and nothing has changed in the meantime.
  async function place(slot,items,was,from,job){
    const back=job.free?()=>{}:await takeTurns(Rules.SLOTS[slot].games.filter(id=>id!==job.held));
    if(!back)return 'later';
    try{
      if(!job.live.on||!stillMine(job.held)||Rules.sum(Store.slot(slot))!==was)return 'later';
      if(!Store.put(slot,items))return 'room';
      Store.note(slot,{rev:from.rev,sum:from.mark,base:whole(slot)?undefined:from.items,sent:[],trial:undefined});
      moved.add(slot);
      return 'same';
    }finally{back()}
  }

  // ---- one look at the cloud
  // only: just these slots. quick: go by what is known instead of asking first, which saves a request while playing.
  // held: the game this tab is about to start. free: this tab holds the turns of all games. live.on turns false when
  // the game did not want to wait any longer; from then on its save must not be touched.
  // The slots whose saves must be left alone because one of their games is open. Without locks (a plain http address) the
  // other tabs only answer that some game is open, not which one, so then it is all of them.
  async function busySlots(held){
    const ids=[...await gamesOpen(),...(running?[running]:[])].filter(id=>id!==held);
    return new Set(ids.every(id=>Rules.slotOfGame(id))?ids.map(Rules.slotOfGame):Rules.SLOT_IDS);
  }
  const assumed=slot=>{const k=Store.known(slot);return k&&Number.isInteger(k.rev)&&typeof k.sum==='string'?{slot,rev:k.rev,mark:k.sum,build:''}:null};
  async function look({only=null,quick=false,held='',free=false,live={on:true}}={}){
    const done={};
    if(!on())return done;
    working++;onChange();
    try{
      await Api.inTurn('cloud',async()=>{
        if(!on())return;
        const slots=(only||Rules.SLOT_IDS).filter(s=>!quick||state[s]!=='clash'&&state[s]!=='newer');
        slots.forEach(s=>{dirty.delete(s);flying.add(s)});
        let list;
        if(quick&&slots.every(assumed))list=slots.map(assumed);
        else{
          const r=await Api.ask(only?'saves.list':'me',{});
          list=r.saves;
          remember(only?{saves:list}:{player:r.player,won:r.won,admin:r.admin===true,saves:list});
        }
        const open=free?new Set():await busySlots(held),job={held,free,live};
        for(const slot of slots){done[slot]=state[slot]=await settle(slot,list.find(m=>m.slot===slot)||null,open.has(slot),job);flying.delete(slot)}
      });
      trouble='';pause=0;lastGood=Date.now();
    }catch(e){flying.clear();fault(e,only)}
    working--;
    if(moved.size){moved.clear();reloadMemory(true)}
    onChange();
    if(running&&!(held&&live.on)){   // before a game starts the player is asked right away (play.js)
      const slot=Rules.slotOfGame(running);
      if(state[slot]==='clash'&&warned!==running){warned=running;tell('This game was also played on another computer. You can pick one of the two saves the next time you open it.',6000)}
    }
    return done;
  }

  // ---- when to look
  let timer=0,timerAt=0,lastSent=0,pause=0;
  function plan(ms){
    const at=Date.now()+ms;
    if(timer&&timerAt<=at)return;
    clearTimeout(timer);timerAt=at;
    timer=setTimeout(()=>{timer=0;if(dirty.size)look({only:[...dirty],quick:!trouble})},ms);
  }
  function fault(e,only){
    if(!(e instanceof Api.Problem))console.error(e);
    trouble=['offline','paused','slow-down','signed-out'].includes(e.code)?e.code:'server';
    (only||Rules.SLOT_IDS).forEach(s=>dirty.add(s));
    if(trouble==='signed-out')return;
    // Waits a little longer after every failed try, up to five minutes.
    pause=Math.min(3e5,(pause||6000)*2);
    clearTimeout(timer);timer=0;plan(trouble==='offline'||trouble==='server'?pause:3e5);
  }
  // Something in this browser's saves changed. The save of the running game goes up after five seconds at the earliest,
  // and then at most every 45 seconds.
  function touch(slot){
    if(!slot||!on())return;
    dirty.add(slot);
    if(!pause)plan(running&&Rules.slotOfGame(running)===slot?Math.max(5000,lastSent+45000-Date.now()):2000);
    onChange();
  }
  // Called for every value a page or a mini game saves. The big games run in a frame of their own, so their saves arrive
  // as storage events. Only the tab that runs the game listens to those, otherwise every open tab would upload.
  afterSave=key=>touch(Rules.slotOf(key));
  window.addEventListener('storage',e=>{
    const slot=e.key?Rules.slotOf(e.key):'';
    if(slot&&running&&Rules.slotOfGame(running)===slot)touch(slot);
  });
  window.addEventListener('online',()=>{pause=0;if(on())look()});
  document.addEventListener('visibilitychange',()=>{
    if(!on())return;
    if(document.hidden){if(dirty.size&&!pause)look({only:[...dirty],quick:true})}
    else if(!running&&(dirty.size||trouble||Date.now()-lastGood>15000||Rules.SLOT_IDS.some(s=>state[s]&&!['same','empty'].includes(state[s]))))look();
  });
  setInterval(()=>{if(!document.hidden&&!running&&on()&&!pause&&Date.now()-lastGood>=3e5)look()},6e4);

  // The page is closing: one last upload, sent without waiting for the answer. An upload that is on its way right now
  // stops together with the page, so those saves are sent once more. The game has written its save by now (tabs.js).
  window.addEventListener('pagehide',()=>{
    if(!on())return;
    if(running){const slot=Rules.slotOfGame(running);if(slot)dirty.add(slot)}
    for(const slot of new Set([...dirty,...flying])){
      const k=Store.known(slot),mine=Store.slot(slot),sum=Rules.sum(mine);
      if(!k||!Number.isInteger(k.rev)||k.sum===sum||!Object.keys(mine).length||state[slot]==='clash'||state[slot]==='newer')continue;
      const sent=Api.shout('saves.put',{slot,items:mine,base:k.rev,...stamp(slot),...(k.why?{why:k.why}:{})});
      if(!sent)continue;
      Store.note(slot,{sent:[sum,...(k.sent||[]).filter(x=>x!==sum)].slice(0,4),trial:whole(slot)?undefined:mine});
      // Only matters when the page stays after all, for example when the Back button brings it back.
      sent.then(r=>{const now=Store.known(slot);if(now&&now.rev===k.rev)landed(slot,mine,r)},()=>{});
    }
  });

  // ---- around a game
  const wait=(ms,v)=>new Promise(r=>setTimeout(r,ms,v));
  // This tab has the game's turn and is about to start it. Makes sure that happens with the newest save.
  // Answers '' (go ahead), 'clash' (two different saves) or 'newer' (this page is too old for the save).
  // Mini games start right away: records and names from two computers can always be put together afterwards.
  async function ready(g){
    const slot=Rules.slotOfGame(g.id);
    if(!slot||!whole(slot)||!on())return '';
    const live={on:true};warned='';
    const done=await Promise.race([look({only:[slot],held:g.id,live}),wait(4500,null)]);
    live.on=false;
    if(!done||!done[slot]){if(on())tell('The cloud is not answering, so you play with the save on this computer. It goes up later.',4600);return ''}
    if(done[slot]==='room')tell('This browser has no room for your newest save, so you play with the one that is here.',5200);
    return done[slot]==='clash'||done[slot]==='newer'?done[slot]:'';
  }
  // The game is closed and saved. A tab that closes itself waits for this, but never longer than three seconds.
  async function left(id){
    const slot=Rules.slotOfGame(id);
    if(!slot||!on())return;
    pause=0;await Promise.race([look({only:[slot],quick:true}),wait(3000)]);
  }

  // ---- things a player decides
  const need=async slots=>{
    const back=await takeTurns(slots.flatMap(s=>Rules.SLOTS[s].games));
    if(!back)throw new Api.Problem('open','Close the open game first. It would save over this.');
    return back;
  };
  const noRoom=()=>new Api.Problem('room','This browser has no room left for the save. Nothing was changed.');
  // Two different saves: which one counts? The other one goes to the older copies first, so it can always come back.
  async function choose(slot,which,held=''){
    const back=held?()=>{}:await need([slot]);
    const use=next=>{
      if(!stillMine(held))throw new Api.Problem('open','The game was closed in the meantime. Nothing was changed.');
      if(!Store.put(slot,next))throw noRoom();
    };
    try{
      await Api.inTurn('cloud',async()=>{
        const theirs=(await Api.ask('saves.get',{slot})).saves[0]||null,mine=Store.slot(slot),job={held,free:true,live:{on:true}};
        if(which==='theirs'&&theirs){
          if(Rules.newerBuild(theirs.build,buildOf(slot)))throw new Api.Problem('newer','That save comes from a newer version of the game. Reload the page first.');
          await Api.ask('saves.keep',{slot,items:mine,...stamp(slot)});
          const next=Rules.withRiders(theirs.items,mine);
          use(next);
          Store.note(slot,{rev:theirs.rev,sum:theirs.mark,sent:[],trial:undefined,why:undefined});
          keepMeta({...theirs,items:undefined});moved.add(slot);
          state[slot]=Rules.sum(next)===theirs.mark?'same':await push(slot,next,theirs.rev,false,job);
        }else{
          const next=theirs?Rules.withRiders(mine,theirs.items):mine;
          use(next);
          if(theirs)Store.note(slot,{rev:theirs.rev,sum:theirs.mark,sent:[],trial:undefined,why:'picked'});
          state[slot]=await push(slot,next,theirs?theirs.rev:0,false,job);
        }
        if(state[slot]!=='same')throw new Api.Problem('again','That did not work. Another computer may be saving right now. Try again in a moment.');
        trouble='';lastGood=Date.now();dirty.delete(slot);
      });
    }finally{back();if(moved.size){moved.clear();reloadMemory(true)}onChange()}
  }
  const history=async slot=>(await Api.ask('saves.history',{slot})).copies;
  // Back to an older copy. What is there now becomes an older copy itself.
  async function goBack(slot,id){
    const back=await need([slot]);
    try{
      await look({only:[slot],free:true});
      if(state[slot]!=='same')throw new Api.Problem('again','Your newest save is not in the cloud yet. Try again in a moment.');
      await Api.inTurn('cloud',async()=>{
        const r=await Api.ask('saves.restore',{slot,id,base:Store.known(slot).rev});
        if(!Store.put(slot,r.items))throw noRoom();
        Store.note(slot,{rev:r.save.rev,sum:r.save.mark,base:whole(slot)?undefined:r.items,sent:[],trial:undefined,why:undefined});
        keepMeta(r.save);moved.add(slot);
      });
    }finally{back();if(moved.size){moved.clear();reloadMemory(true)}onChange()}
  }

  // ---- what was played here before somebody signed in. It stays aside; the player decides what the account gets.
  // What was brought over once is not offered again, also not after the account played on with it.
  const brought=()=>{const b=Store.book(),all=Store.get('brought',{});return b&&Rules.isObject(all[b.uid])?all[b.uid]:{}};
  function offers(){
    const guest=Store.get('guest'),had=brought();
    if(!Store.book()||!guest||!Rules.isObject(guest.items))return [];
    return Rules.SLOT_IDS.map(slot=>{
      const mine=Store.slot(slot,guest.items),theirs=Store.slot(slot);
      if(!Rules.hasProgress(slot,mine)||had[slot]===Rules.sum(mine))return null;
      const both=Rules.hasProgress(slot,theirs);
      if(both&&!Rules.adds(slot,mine,theirs))return null;   // the account has all of it already
      // The list of games somebody opened is nice to have, but no reason to ask a question.
      const minor=slot==='launcher'&&!Rules.open(slot,mine).favorites.length;
      return {slot,both,minor,pick:both&&whole(slot),mine:Rules.summary(slot,mine),theirs:Rules.summary(slot,theirs)};
    }).filter(Boolean);
  }
  async function adopt(slots){
    const guest=Store.get('guest');
    if(!slots.length||!guest)return;
    const back=await need(slots);
    try{
      // First everything the account has goes up, so whatever is replaced now can be found among the older copies.
      const now=await look({only:slots,free:true});
      if(slots.some(s=>now[s]!=='same'&&now[s]!=='empty'))throw new Api.Problem('again','The cloud is not answering right now. Nothing was changed. Try again in a moment.');
      await Api.inTurn('cloud',async()=>{
        for(const slot of slots){
          const mine=Store.slot(slot,guest.items),theirs=Store.slot(slot),any=Object.keys(theirs).length>0;
          if(!Store.put(slot,any?Rules.merge(slot,null,theirs,mine)||Rules.withRiders(mine,theirs):mine))throw noRoom();   // the account's own settings win
          if(any)Store.note(slot,{why:'picked'});
        }
        const had=Store.get('brought',{});
        try{Store.set('brought',{...had,[Store.book().uid]:{...brought(),...Object.fromEntries(slots.map(s=>[s,Rules.sum(Store.slot(s,guest.items))]))}})}catch{}
      });
      reloadMemory(true);
      await look({only:slots,free:true});
    }finally{back();onChange()}
  }

  // Somebody else is here now, or nobody. Nothing of the account before may linger.
  function reset(){
    for(const k of Object.keys(state))delete state[k];
    dirty.clear();flying.clear();clearTimeout(timer);timer=0;trouble='';pause=0;lastGood=0;lastSent=0;
  }

  // Another tab settled a save, so what this tab remembers about it is out of date.
  function heard(before,after){
    for(const s of Rules.SLOT_IDS){const a=before[s]||{},b=after[s]||{};if(a.rev!==b.rev||a.sum!==b.sum)delete state[s]}
    onChange();
  }

  // ---- one line for the page: how are things?
  function status(){
    const name=s=>Rules.SLOTS[s].label,find=v=>Rules.SLOT_IDS.find(s=>state[s]===v);
    if(!on())return Store.book()?{dot:'bad',text:'You are signed out. Sign in again to keep saving to the cloud.'}:{dot:'',text:''};
    const clash=find('clash'),newer=find('newer'),size=find('size'),room=find('room'),later=find('later');
    if(clash)return {dot:'bad',text:name(clash)+' has two different saves. Pick one below.'};
    if(newer)return {dot:'bad',text:'Your '+name(newer)+' save comes from a newer version of this site. Reload the page to use it.'};
    if(size)return {dot:'bad',text:'Your '+name(size)+' save is too big for the cloud. It stays on this computer.'};
    if(room)return {dot:'bad',text:'This browser has no room left, so your newest '+name(room)+' save could not be put here.'};
    if(trouble==='paused')return {dot:'wait',text:'Cloud saving is paused for everybody right now. Your progress is safe on this computer and goes up later.'};
    if(trouble)return {dot:'wait',text:'No connection to the cloud. Your progress is safe on this computer and goes up later.'};
    if(working||dirty.size||!lastGood)return {dot:'busy',text:lastGood?'Saving...':'Checking your saves...'};
    const left=unsent();
    if(later)return {dot:'wait',text:left.includes(later)?name(later)+' was also played on another computer. That gets sorted out when the open game is closed.':'There is a newer '+name(later)+' save in the cloud. It comes here when the open game is closed.'};
    if(left.length)return {dot:'wait',text:'Your newest '+name(left[0])+' save is not in the cloud yet. It goes up as soon as possible.'};
    return {dot:'ok',text:'Everything is saved in your account.'};
  }

  return {on,me,remember,metaOf,look,touch,ready,left,choose,history,goBack,offers,adopt,unsent,status,state,reset,heard,whole,device:DEVICE,watch:f=>{onChange=f}};
})();
