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
