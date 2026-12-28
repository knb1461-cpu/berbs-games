// Accounts: joining, signing in and out, and who the page shows. How it looks is in pages-account.js.
const Account=(()=>{
  const GAMES=CATALOG.games.filter(g=>g.launch).map(g=>g.id);
  const later=ms=>new Promise(r=>setTimeout(r,ms));

  // off    this page has no account server (or the browser cannot store anything)
  // guest  nobody is signed in; the saves here are the guest's
  // in     signed in
  // over   the server ended the sign-in; the saves here still belong to that account
  function state(){
    if(!Api.on)return 'off';
    const b=Store.book(),s=Api.session();
    return !b?'guest':s&&s.uid===b.uid&&s.refresh?'in':'over';
  }
  const owner=()=>(Store.book()||{}).uid||'';
  let picked=[];   // changes to the player card that the server has not answered yet
  function player(){
    if(!['in','over'].includes(state()))return null;
    const m=Cloud.me(),s=Api.session();
    return Object.assign({},m&&m.player||{username:s&&s.username||'',name:'',avatar:'duck',card:'midnight'},...picked);
  }
  const won=()=>{const m=Cloud.me();return m&&Array.isArray(m.won)?m.won:[]};
  const isAdmin=()=>{const m=Cloud.me();return state()==='in'&&!!m&&m.admin===true};
  const gameOpen=()=>new Api.Problem('open','A game is still open in another tab. Close it first, so its progress is saved, then try again.');
  const noRoom=()=>new Api.Problem('room','This browser has no room left for a second set of saves. Nothing was changed. A backup from Settings and a cleaned-up browser help.');
  // The page keeps favorites, settings and the like in memory. After a swap all of that is read again.
  const mark=()=>state()+owner();
  function redraw(){seen=mark();picked=[];reloadMemory();drawWho();if(!launcher.hidden)drawMenus(page)}

  // Progress that has not reached the cloud waits in this browser until its owner signs in here again.
  function park(b){
    const slots={};
    for(const slot of Rules.SLOT_IDS){
      const items=Store.slot(slot),k=b.slots[slot];
      if(Object.keys(items).length&&(!k||k.sum!==Rules.sum(items))&&(k||Rules.hasProgress(slot,items)))slots[slot]={items,known:k||null};
    }
    return Object.keys(slots).length?{['parked.'+b.uid]:{at:Date.now(),slots}}:{};
  }

  // The account's saves take the place of what is here. What was here is kept aside and comes back when signing out.
  async function enter(username,password){
    const taken=()=>new Api.Problem('open','Somebody is signed in here already. Sign out first.');
    if(state()==='in')throw taken();
    if((await gamesOpen()).length)throw gameOpen();
    const tokens=await Api.signIn(username,password),token=tokens.access_token,uid=tokens.user.id,slow={timeout:25000};
    let made=false;   // is this account only a few minutes old?
    try{
      const [mine,full]=await Promise.all([Api.run('me',{},token,slow),Api.run('saves.get',{slots:Rules.SLOT_IDS},token,slow)]);
      const session=Api.makeSession(tokens,mine.player.username),info={uid,player:mine.player,won:mine.won,admin:mine.admin===true,saves:mine.saves};
      const back=await takeTurns(GAMES);
      if(!back)throw gameOpen();
      try{
        await Api.inTurn('cloud',async()=>{
          const b=Store.book();
          if(b&&b.uid!==uid&&state()==='in')throw taken();   // another tab was faster
          // The same person again, after the sign-in ran out: the copy here stays, and the next look compares it.
          if(b&&b.uid===uid){Store.set('session',session);Store.set('me',info);return}   // enter() goes on below
          const items={},slots={},parked=Store.get('parked.'+uid),keep={session,me:info,...(b?park(b):{})};
          // A new account starts with the look this browser has now. Favorites and played games are asked about later.
          if(!full.saves.some(f=>f.slot==='launcher'))for(const [k,v] of Object.entries(b?{}:Store.slot('launcher')))if(!/\.(?:favorites|recent)$/.test(k))items[k]=v;
          for(const f of full.saves){Object.assign(items,f.items);slots[f.slot]={rev:f.rev,sum:f.mark,...(Cloud.whole(f.slot)?{}:{base:f.items})}}
          for(const [slot,p] of Object.entries(parked&&Rules.isObject(parked.slots)?parked.slots:{})){
            for(const k of Object.keys(items))if(Rules.slotOf(k)===slot)delete items[k];
            Object.assign(items,p.items);slots[slot]=p.known||{};
          }
          if(!Store.swap({uid,items,slots,keep,drop:['parked.'+uid]},b?null:{at:Date.now(),items:Store.all()}))throw noRoom();
        });
      }finally{back()}
      made=Date.parse(mine.now)-Date.parse(mine.player.since)<3e5;
    }catch(e){Api.signOut(token);throw e}
    Cloud.reset();redraw();
    Cloud.look();   // on its own: nobody has to wait for it
    return {made};
  }

  // Back to the guest's saves. Answers true when something could not be uploaded and is waiting here.
  // upload:false is for a sign-in that already ended, forget:true for an account that was just deleted.
  async function leave({upload=true,forget=false}={}){
    const b=Store.book();
    if(!b)return false;
    const back=await takeTurns(GAMES);
    if(!back)throw gameOpen();
    let waiting=false,s=null;
    try{
      if(upload&&state()==='in')await Promise.race([Cloud.look({free:true}),later(12000)]);
      await Api.inTurn('cloud',async()=>{
        const now=Store.book()||b,guest=Store.get('guest'),keep=forget?{}:park(now);
        s=Api.session();
        waiting=Object.keys(keep).length>0;
        if(!Store.swap({uid:'',items:guest&&Rules.isObject(guest.items)?guest.items:{},slots:{},keep,drop:['session','me','guest',...(forget?['parked.'+now.uid]:[])]}))throw noRoom();
      });
    }finally{back()}
    if(s&&s.access&&!forget)Api.signOut(s.access);
    Cloud.reset();redraw();
    return waiting;
  }

  const join=input=>Api.open('signup',input,{timeout:25000});
  const recover=(username,code,password)=>Api.open('recover',{username,code,password},{timeout:25000});
  // Quick changes to the card go one after the other, and never while the saves are being compared. That way an old answer
  // cannot land on top of a newer one. Until the last one is here, the page shows what was picked.
  async function change(patch){
    const who=owner();picked.push(patch);
    try{await Api.inTurn('cloud',async()=>{if(owner()===who)Cloud.remember({player:(await Api.ask('profile.set',patch)).player})})}
    finally{picked=picked.filter(p=>p!==patch)}
  }
  window.addEventListener('pagehide',()=>{const sent=picked.length&&state()==='in'&&Api.shout('profile.set',Object.assign({},...picked));if(sent)sent.catch(()=>{})});
  // Supabase ends every sign-in when the password changes, this one too. So this page signs in again right away.
  let settling=false;
  async function newPassword(password,next){
    const name=player().username;let doubt=null;settling=true;
    // Without an answer, or signed out all of a sudden: the change may have worked. The new password settles it.
    try{
      try{await Api.ask('account.password',{password,next})}catch(e){if(!['offline','signed-out'].includes(e.code))throw e;doubt=e}
      try{Store.set('session',Api.makeSession(await Api.signIn(name,next),name))}
      catch{if(!doubt)Api.over();throw doubt||new Api.Problem('again','Your password is changed. Now sign in with the new one.')}
    }finally{settling=false;if(mark()!==seen)redraw()}
  }
  const newCode=password=>Api.ask('account.code',{password}).then(r=>r.code);
  const signOutOthers=async()=>{const r=await Api.signOut(await Api.token(),'others');if(!r||!r.ok)throw new Api.Problem('offline','That did not work. Check your internet and try again.')};
  const everything=()=>Api.ask('account.export',{},{timeout:30000}).then(r=>r.data);
  async function erase(password){await Api.ask('account.delete',{password},{timeout:25000});await leave({upload:false,forget:true})}

  // Was the player already asked about the guest's progress in this browser? Asked again only when there is more of it.
  const guestMark=()=>{const g=Store.get('guest');return g&&Rules.isObject(g.items)?Rules.sum(Object.fromEntries(Rules.SLOT_IDS.filter(s=>s!=='launcher').flatMap(s=>Object.entries(Store.slot(s,g.items))))):''};
  const askedBefore=()=>{const b=Store.book(),a=Store.get('asked',{});return !!b&&a[b.uid]===guestMark()};
  function markAsked(){const b=Store.book(),a=Store.get('asked',{});if(b)try{Store.set('asked',{...a,[b.uid]:guestMark()})}catch{}}

  // Somebody signed in or out in another tab, or that tab saved something.
  let seen=mark(),timer;
  window.addEventListener('storage',e=>{
    if(e.key!==null&&!['session','me','sync'].some(n=>e.key===Store.BOX+n))return;
    if(e.key===Store.BOX+'sync'&&e.oldValue&&e.newValue)try{Cloud.heard(JSON.parse(e.oldValue).slots,JSON.parse(e.newValue).slots)}catch{}
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(mark()!==seen){Cloud.reset();redraw();if(state()==='in'&&!launcher.hidden)Cloud.look()}
      else drawCloud();
    },120);
  });
  // The server ended the sign-in while this page was open: the password was changed elsewhere, or the account is gone.
  Api.whenOver(()=>setTimeout(()=>{
    if(settling||state()!=='over'||mark()===seen)return;
    tell('You were signed out. Your progress stays on this computer until you sign in again.',6000);redraw();
  },0));

  return {state,player,won,isAdmin,enter,leave,join,recover,change,newPassword,newCode,signOutOthers,everything,erase,askedBefore,markAsked};
})();

// The person on the player card: the account when somebody is signed in, otherwise this browser's own guest.
const person=()=>Account.player()||{...profile,username:''};
const accountLink=()=>'#/profile/'+(Account.state()==='guest'?'join':'sign-in');
// A game the dashboard opened for people with an account only.
const membersOnly=g=>g.access==='accounts'&&Account.state()!=='in';
