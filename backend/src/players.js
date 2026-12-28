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
