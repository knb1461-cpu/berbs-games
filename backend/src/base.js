// What every action uses: settings, the database, the sign-in service, limits and small crypto helpers.
// The build puts all files of this folder inside one function, createApi(options). options.env reads a setting by name.
// The tests pass their own clock and settings; on Supabase the real ones are used (see serve.js).
const env=options.env,web=options.fetch||((...a)=>fetch(...a)),clock=options.now||(()=>Date.now());
const VERSION='%%CODE%%';   // a fingerprint of the whole file, filled in by the build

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
