// The line to the accounts server (src/data/backend.json says where it is).
// The address and the key are public on purpose: they only say which project to ask. What somebody may do is decided on
// the server, from the token they get when they sign in. The secret key is never part of this page.
const BACKEND=%%BACKEND%%;
const Api=(()=>{
  const on=!!BACKEND.url&&/^https?:$/.test(location.protocol)&&Store.works;
  class Problem extends Error{constructor(code,message,more){super(message);this.code=code;this.more=more||{}}}
  const offline=()=>new Problem('offline','The account server is not answering. Check your internet and try again in a moment.');
  const signedOut=()=>new Problem('signed-out','You are signed out. Please sign in again.');
  // Two tabs must never use the same refresh token at the same moment, so they take turns. Where the browser has no locks,
  // at least everything in this tab goes one after the other.
  const lines={};
  const inTurn=(name,job)=>canLock?new Promise((ok,no)=>{holdLock(Store.BOX+name,{},()=>job().then(ok,no)).catch(no)}):lines[name]=(lines[name]||Promise.resolve()).catch(()=>{}).then(job);

  async function send(path,body,headers,{timeout=12000,keepalive=false}={}){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),timeout);
    try{
      const answer=await fetch(BACKEND.url+path,{method:'POST',headers,body:JSON.stringify(body),signal:stop.signal,keepalive,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      const text=await answer.text();
      let data=null;try{data=JSON.parse(text)}catch{}
      return {status:answer.status,ok:answer.ok,data:Rules.isObject(data)?data:{}};
    }catch{throw offline()}
    finally{clearTimeout(timer)}
  }

  // ---- signing in happens at Supabase Auth itself, so its limits per visitor count. No email is ever asked for:
  // the address is made from the username and ends in .invalid, which can never receive mail.
  const mail=name=>Rules.nameKey(name)+'@players.berbs-games.invalid';
  const auth=(path,body,token)=>send('/auth/v1/'+path,body,{apikey:BACKEND.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})});
  async function signIn(username,password){
    const r=await auth('token?grant_type=password',{email:mail(username),password});
    if(r.ok&&r.data.access_token&&r.data.user&&r.data.user.id)return r.data;
    if(r.status===429)throw new Problem('slow-down','Too many tries. Wait a few minutes and try again.');
    if(r.status>=500||!r.data.code&&!r.data.error_code)throw offline();
    throw new Problem('wrong','That username and password do not belong together.');
  }
  const session=()=>{const s=Store.get('session');return s&&typeof s.uid==='string'&&s.uid?s:null};
  const makeSession=(tokens,username)=>({uid:tokens.user.id,username,access:tokens.access_token,refresh:tokens.refresh_token,until:Date.now()+(tokens.expires_in||3600)*1000});
  // The server no longer accepts this sign-in: the password changed, or the account is gone. The saves stay where they are.
  let ended=()=>{};   // account.js puts its own function here
  function over(){const s=session();if(s)try{Store.set('session',{uid:s.uid,username:s.username})}catch{}ended()}

  let renewing=null;
  async function token(force){
    const s=session();
    if(!s||!s.refresh)throw signedOut();
    if(!force&&s.until-Date.now()>6e4)return s.access;
    return renewing||(renewing=renew(s.refresh).finally(()=>{renewing=null}));
  }
  const renew=used=>inTurn('refresh',async()=>{
    const s=session();
    if(!s||!s.refresh)throw signedOut();
    if(s.refresh!==used&&s.until-Date.now()>6e4)return s.access;   // another tab was faster
    const r=await auth('token?grant_type=refresh_token',{refresh_token:s.refresh});
    if(r.ok&&r.data.access_token){Store.set('session',makeSession({user:{id:s.uid},...r.data},s.username));return r.data.access_token}
    if(r.status===429||r.status>=500||!r.data.code&&!r.data.error_code)throw offline();
    over();throw signedOut();
  });
  const signOut=(token,scope='local')=>auth('logout?scope='+scope,{},token).catch(()=>{});

  // ---- everything else goes to our own server function. As plain text, so the browser does not have to ask first.
  async function run(action,input,token,options){
    const r=await send('/functions/v1/berbs-api',{...input,action,...(token?{token}:{})},{'Content-Type':'text/plain;charset=UTF-8'},options);
    if(r.data.ok===true)return r.data;
    if(typeof r.data.code!=='string'||typeof r.data.message!=='string')throw r.status===429?new Problem('slow-down','The server is very busy. Try again in a few minutes.'):offline();
    throw new Problem(r.data.code,r.data.message,r.data);
  }
  // open() is for what works without an account. ask() needs one and renews the sign-in by itself when it has to.
  const open=(action,input,options)=>run(action,input,'',options);
  async function ask(action,input,options){
    const first=await token();
    try{return await run(action,input,first,options)}
    catch(e){if(e.code!=='signed-out')throw e}
    // The server does not know this token any more. Asking for a new one settles whether the sign-in still counts.
    const second=await token(true);
    try{return await run(action,input,second,options)}
    catch(e){if(e.code==='signed-out')over();throw e}
  }
  // The last chance while the page is closing: sent without waiting, and only when the token is still good.
  // Browsers carry at most 64 KB for a page that is already gone.
  function shout(action,input){
    const s=session();if(!s||!s.refresh||s.until-Date.now()<5000)return null;
    return new Blob([JSON.stringify(input)]).size<58000?run(action,input,s.access,{keepalive:true,timeout:20000}):null;
  }

  // What to tell the player. Anything unexpected goes to the console, not onto the page.
  function why(e){if(e instanceof Problem)return e.message;console.error(e);return 'Something went wrong. Please try again in a moment.'}

  return {on,Problem,why,inTurn,signIn,makeSession,session,over,whenOver:f=>{ended=f},token,signOut,open,run,ask,shout};
})();
