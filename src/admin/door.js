// The door: signing in, opening the dashboard with PIN and key, and the very first set-up.
// Opening it takes three things at once: the admin's account, its PIN, and a signature from the key file.
let screen='sign-in';   // sign-in, unlock or setup
let reason='';          // what the next screen says first, for example why the dashboard was locked
let inHand=null;        // the key that was dropped. Forgotten as soon as the dashboard is open.
let lost=false;         // a recovery code instead of the key
const TEST_NOTE=BACKEND.test?'<p class="test-note">'+icon('i-cone')+'<span>This is a test server on this computer. Everything in it disappears when the preview is closed.</span></p>':'';

// The dashboard closes. What it showed is gone from the page, and only what was half written is kept in memory.
function shut(message='',signedOut=false){
  desk=null;data=null;inHand=null;lost=false;reason=message;
  closeAsk();
  if(signedOut){account=null;memory.clear();dropPapers()}
  screen=account?'unlock':'sign-in';draw();
}
// The same, and the server is told, so the session is over there too.
function lock(message){
  if(desk)Api.ask('admin.lock',{admin:desk.admin}).catch(()=>{});
  shut(message);
}
async function signOut(){
  const s=Store.get('session');
  if(desk)await Api.ask('admin.lock',{admin:desk.admin}).catch(()=>{});
  if(s&&s.access)Api.signOut(s.access);
  shut('',true);
}
async function enter(r){
  desk={admin:r.admin,until:at(r.until),idle:r.idleMinutes*6e4,how:r.how};
  try{await load()}catch(e){desk=null;throw e}
  inHand=null;lost=false;reason='';touched=Date.now();draw();
}

const doorButton=(what,label)=>'<button type="button" class="undo" data-door="'+what+'">'+label+'</button>';
const doorBox=(title,text,form,links='')=>'<section class="pane sign-form door"><h1>'+title+'</h1>'+(reason?'<p class="told" role="status">'+escText(reason)+'</p>':'')+text+'<form id="door" novalidate>'+form+'</form>'+(links?'<p class="links">'+links+'</p>':'')+'</section>';
const DOOR={
  'sign-in':{
    html:()=>doorBox('Sign in','<p>With your own Berb\'s Games account. That alone opens nothing: your PIN and your key come next.</p>',
      '<label class="field">Username<input type="text" name="username" autocomplete="username" maxlength="20" autocapitalize="none" spellcheck="false"></label><label class="field">Password<input type="password" name="password" autocomplete="current-password" maxlength="72"></label>'+WRONG+'<button type="submit" class="btn go">Next</button>','<a href="./#/profile/join">No account yet? Make one on the website first.</a>'),
    async run(v){
      const name=v.username.trim();
      if(!name||!v.password)return 'Fill in your username and your password.';
      Store.set('session',Api.makeSession(await Api.signIn(name,v.password),name));
      await whoAmI();
    }
  },
  unlock:{
    html:()=>doorBox('Open the dashboard','<p>Hello <b>'+escText(account.username)+'</b>. '+(lost?'Your PIN and one of the recovery codes you saved. Each code works once.':'Your PIN, and the key file from your USB drive.')+'</p>',
      pinField('pin','PIN')+(lost?textField('recovery','Recovery code','',40,'autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM-NPQR"'):'<div class="field"><span>Key</span>'+dropBox('Drop your key file here','Or click to pick '+KEY_FILE+' from your USB drive.')+'</div>')+WRONG+'<button type="submit" class="btn go">'+icon('lock')+'Open</button>',
      (lost?doorButton('found','I have my key after all')+doorButton('setup','Lost the codes too?'):doorButton('lost','I lost my USB drive'))+doorButton('out','Sign out')),
    ready(){if(!lost)readyDrop(key=>{inHand=key})},
    async run(v){
      const bad=pinProblem(v.pin);if(bad)return bad;
      if(lost&&!v.recovery.trim())return 'Type one of your recovery codes.';
      if(!lost&&!inHand)return 'Drop your key file into the box first.';
      try{
        const c=await Api.ask('admin.challenge');
        await enter(await Api.ask('admin.unlock',{pin:v.pin,challenge:c.id,...(lost?{recovery:v.recovery}:{key:inHand.id,signature:await inHand.sign('berbs-admin-unlock|'+c.id+'|'+c.nonce+'|'+c.player)})},{timeout:20000}));
      }catch(e){
        if(e.code==='unlock')$('#door [name=pin]').value='';
        if(e.code==='signed-out'){shut(e.message,true);return}
        if(e.code==='not-admin'){account.admin=false;screen='setup';draw();return}
        throw e;
      }
    }
  },
  setup:{
    html:()=>doorBox('Set up the dashboard',(account.admin?'<p>A new set-up code starts over: a new PIN, a new key and new recovery codes. Everything from before stops working. Announcements and settings stay.</p>':'<p><b>'+escText(account.username)+'</b> is not the admin of this website. If the website is yours, you can change that here, once.</p>'),
      '<ol class="steps"><li><h2>Set-up code</h2><p>The secret called ADMIN_SETUP_CODE that you saved in your Supabase project. It works once.</p>'+textField('code','Set-up code','',200,'spellcheck="false" autocapitalize="none"')+'</li>'+
      '<li><h2>PIN</h2><p>You type it every time you open the dashboard. Better not one you use anywhere else.</p>'+pinField('pin','New PIN','6 to 12 digits.')+pinField('again','The same PIN again')+'</li>'+
      '<li><h2>USB key</h2><p>A small file that opens the dashboard together with your PIN. Whoever has it has half of the lock, so it belongs on your USB drive and nowhere else.</p>'+keyMaker('My USB drive')+'</li></ol>'+WRONG+'<button type="submit" class="btn go">'+icon('i-shield')+'Finish</button>',
      (account.admin?doorButton('found','Back'):'')+doorButton('out','Sign out')),
    ready(){readyMaker(key=>{inHand=key})},
    async run(v){
      if(!v.code.trim())return 'Type the set-up code.';
      const bad=pinProblem(v.pin,v.again);if(bad)return bad;
      if(!inHand)return 'Make your key file, and drop it into the box to check it.';
      const key=publicHalf(inHand);let r;
      try{r=await Api.ask('admin.setup',{code:v.code,pin:v.pin,key},{timeout:25000})}
      catch(e){
        if(e.code==='signed-out'){shut(e.message,true);return}
        if(e.code!=='setup-code'&&e.code!=='offline')throw e;
        // When an answer gets lost on the way, browsers send the request again by themselves, and then the code is used up
        // by the first one. Whether it worked is easy to find out: the new PIN and key open the dashboard.
        const c=await Api.ask('admin.challenge').catch(()=>null),mine=c&&await Api.ask('admin.unlock',{pin:v.pin,challenge:c.id,key:key.id,signature:await inHand.sign('berbs-admin-unlock|'+c.id+'|'+c.nonce+'|'+c.player)},{timeout:20000}).catch(()=>null);
        if(!mine)throw e;
        r={...mine,...await Api.ask('admin.codes.new',{admin:mine.admin,pin:v.pin})};
      }
      account.admin=true;await enter(r);
      await showRecovery(r.codes,'The dashboard is yours.');
      tell('All set. Next time you need this account, your PIN and your USB key.',6000);
    }
  }
};
async function whoAmI(){
  const me=await Api.ask('me');
  account={username:me.player.username,admin:me.admin===true};
  reason='';screen=account.admin?'unlock':'setup';draw();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-door]');if(!b)return;
  const what=b.dataset.door;reason='';inHand=null;
  if(what==='out'){signOut();return}
  lost=what==='lost';screen=what==='setup'?'setup':'unlock';draw();
});

// ---- the dashboard locks itself: after half an hour without a click or a key, at the end of its longest time, and
// when the page is closed. While somebody works in it for a long time without saving, the server gets a sign of life.
let touched=0;
for(const kind of ['pointerdown','keydown'])addEventListener(kind,()=>{
  if(!desk)return;
  touched=Date.now();
  if(touched-heard>desk.idle/2){heard=touched;load().then(drawMenu,()=>{})}
},{passive:true,capture:true});
function watch(){
  // No data yet: it is just being opened. The time of the last click is still the one from before.
  if(!desk||!data)return;
  if(Date.now()-touched>=desk.idle)lock('Locked, because nothing happened for '+Math.round(desk.idle/6e4)+' minutes.');
  else if(now()>=desk.until)lock('Locked. After a few hours the dashboard wants your key again.');
  else drawWho();
}
setInterval(watch,10000);
document.addEventListener('visibilitychange',watch);
addEventListener('pagehide',()=>{
  if(!desk)return;
  const admin=desk.admin;desk=null;data=null;Api.shout('admin.lock',{admin});
});
Api.whenOver(()=>{if(account)shut('You were signed out. Please sign in again.',true)});
