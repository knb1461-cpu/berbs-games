'use strict';
// A stand-in for Supabase that runs on this computer only, for tests and previews. Nothing to install, nothing online.
// It is NOT the real thing. It copies the small part of Supabase that this project uses:
//   sign-in service  /auth/v1/...       made-up tokens, passwords scrambled with scrypt
//   database         /rest/v1/...       the tables, checks and rights come from backend/schema.sql, run by Node's own SQLite
//   server function  /functions/v1/...  the real function, exactly the file that goes to Supabase
// The real service still has to be tried once it exists. docs/ACCOUNTS-SETUP.md has the list for that.
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {buildApi,root}=require('./build.cjs');
const createApi=()=>new Function(buildApi()+'\nreturn createApi')();
const FUNCTION='/functions/v1/berbs-api';
// LAG=300 makes it as slow as a server far away: each way takes up to 300 ms, never the same, so answers can also overtake
// each other.
const LAG=Number(process.env.LAG)||0,onTheWay=()=>LAG?new Promise(go=>setTimeout(go,Math.random()*LAG)):null;

// ---- schema.sql, line by line into SQLite. Anything this does not know stops with an error instead of being skipped.
function readSchema(sql){
  const tables={},order=[],run=[],locked=new Set(),closed=new Set(),opened=new Set();
  const names=s=>[...s.matchAll(/public\.(\w+)/g)].map(m=>m[1]);
  for(const raw of sql.replace(/--[^\n]*/g,'').split(';')){
    const s=raw.replace(/\s+/g,' ').trim();if(!s)continue;
    let m;
    if((m=/^create table if not exists public\.(\w+) \((.*)\)$/.exec(s))){
      const columns={};
      for(const part of splitTop(m[2])){const c=/^(\w+) (uuid|text|integer|bigint|boolean|timestamptz)\b/.exec(part);if(c)columns[c[1]]=c[2]}
      tables[m[1]]=columns;order.push(m[1]);
      const body=m[2].replace(/bigint generated always as identity primary key/g,'integer primary key autoincrement').replace(/\b(\w+) ~ ('(?:[^']|'')*')/g,'regexp($2,$1)')
        .replace(/char_length\(/g,'length(').replace(/\buuid\b|\btimestamptz\b/g,'text').replace(/default now\(\)/g,'default (stamp())').replace(/references auth\.users \(id\)/g,'references auth_users (id)').replace(/public\./g,'');
      run.push('create table if not exists '+m[1]+' ('+body+')');
    }else if(/^create index if not exists \w+ on public\.\w+ \([\w, ]+\)$/.test(s))run.push(s.replace('public.',''));
    else if((m=/^alter table public\.(\w+) enable row level security$/.exec(s)))locked.add(m[1]);
    else if((m=/^revoke all on (.+) from anon, authenticated$/.exec(s)))names(m[1]).forEach(n=>closed.add(n));
    else if((m=/^grant select, insert, update, delete on (.+) to service_role$/.exec(s)))names(m[1]).forEach(n=>opened.add(n));
    else if(/^insert into public\.\w+ \([\w, ]+\) values \([^)]*\) on conflict \(\w+\) do nothing$/.test(s))run.push(s.replace('public.',''));
    else if(s!=="notify pgrst, 'reload schema'")throw Error('schema.sql has something the stand-in does not know: '+s.slice(0,120));
  }
  return {tables,order,run,locked,closed,opened};
}
function splitTop(s){
  const out=[];let depth=0,quote=false,from=0;
  for(let i=0;i<s.length;i++){const c=s[i];if(c==="'")quote=!quote;if(quote)continue;if(c==='(')depth++;if(c===')')depth--;if(c===','&&!depth){out.push(s.slice(from,i).trim());from=i+1}}
  out.push(s.slice(from).trim());return out;
}

function standin({setupCode='',env:more={},keepPage=0,oldKeys=false}={}){
  const {DatabaseSync}=require('node:sqlite');
  let ahead=0;const now=()=>Date.now()+ahead,stamp=(t=now())=>new Date(t).toISOString();
  const random=n=>crypto.randomBytes(n).toString('hex');
  const PUBLIC=oldKeys?'anon.'+random(20):'sb_publishable_'+random(16),SECRET=oldKeys?'service.'+random(20):'sb_secret_'+random(16);
  const db=new DatabaseSync(':memory:'),schema=readSchema(fs.readFileSync(path.join(root,'backend/schema.sql'),'utf8'));
  db.function('regexp',{deterministic:true},(p,x)=>x==null?null:new RegExp(p,'u').test(x)?1:0);
  db.function('stamp',()=>stamp());
  db.exec('pragma foreign_keys=on');
  db.exec('create table auth_users (id text primary key, email text unique not null, salt text not null, hash text not null, app text not null, created_at text not null)');
  // Twice on purpose: the setup guide says the file can be run again.
  for(let i=0;i<2;i++)for(const s of schema.run)db.exec(s);

  // ---- the database's web address, the way PostgREST answers
  const fail=(status,code,message)=>{throw Object.assign(Error(message),{http:status,code})};
  const TIME=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  function toDb(type,v){
    if(v===null||v===undefined)return null;
    if(type==='boolean'){if(typeof v==='boolean')return v?1:0;if(v==='true'||v==='false')return v==='true'?1:0;fail(400,'22P02','invalid input syntax for type boolean')}
    if(type==='timestamptz'){if(!TIME.test(v)||!Number.isFinite(Date.parse(v)))fail(400,'22007','invalid input syntax for type timestamp with time zone: '+v);return stamp(Date.parse(v))}
    if(type==='integer'||type==='bigint'){const n=Number(v);if(!Number.isInteger(n)||v==='')fail(400,'22P02','invalid input syntax for type '+type+': '+v);if(type==='integer'&&Math.abs(n)>2147483647)fail(400,'22003','integer out of range');return n}
    if(type==='uuid'&&!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v))fail(400,'22P02','invalid input syntax for type uuid: '+v);
    if(typeof v!=='string')fail(400,'22P02','text expected, got '+typeof v);
    if(v.includes('\u0000')||!v.isWellFormed())fail(400,'22P05','unsupported Unicode escape sequence');
    return v;
  }
  const fromDb=(type,v)=>v===null?null:type==='boolean'?!!v:type==='timestamptz'?v.replace('Z','+00:00'):v;
  const trouble=e=>{
    if(e.http)return e;
    const map={275:[400,'23514'],787:[409,'23503'],2067:[409,'23505'],1555:[409,'23505'],1299:[400,'23502']}[e.errcode];
    return Object.assign(Error(e.message),map?{http:map[0],code:map[1]}:{http:500,code:'XX000'});
  };
  function rest(method,url,headers,body,role){
    const table=url.pathname.slice('/rest/v1/'.length),columns=schema.tables[table];
    if(!columns)fail(404,'PGRST205','Could not find the table public.'+table);
    // Row level security without a single policy: the public roles have no rights and would see nothing anyway.
    if(role!=='service_role'){if(!schema.closed.has(table)||!schema.locked.has(table))fail(500,'STANDIN','schema.sql leaves '+table+' open to everybody');fail(role==='anon'?401:403,'42501','permission denied for table '+table)}
    if(!schema.opened.has(table))fail(403,'42501','permission denied for table '+table);
    const known=c=>Object.prototype.hasOwnProperty.call(columns,c)?c:fail(400,'42703','column '+table+'.'+c+' does not exist');
    const tests=[],args=[],prefer=headers.get('prefer')||'',OPS={eq:'=',neq:'<>',gt:'>',gte:'>=',lt:'<',lte:'<='};
    let select=Object.keys(columns),tail='';
    for(const [k,v] of url.searchParams){
      if(k==='select'){select=v.split(',').map(known);continue}
      if(k==='limit'){tail+=' limit '+Number(v);continue}
      if(k==='order'){tail=' order by '+v.split(',').map(o=>{const [c,d='asc']=o.split('.');return known(c)+(d==='desc'?' desc':' asc')}).join(', ')+tail;continue}
      if(k==='on_conflict')continue;
      known(k);const dot=v.indexOf('.'),op=v.slice(0,dot),x=v.slice(dot+1);
      if(op==='is'){if(!['null','true','false'].includes(x))fail(400,'PGRST100','bad filter '+v);tests.push(x==='null'?k+' is null':k+'='+(x==='true'?1:0))}
      else if(op==='in'){const list=/^\((.*)\)$/.exec(x)[1].split(',').filter(Boolean);tests.push(k+' in ('+list.map(()=>'?').join(',')+')');args.push(...list.map(i=>toDb(columns[k],i)))}
      else if(OPS[op]){tests.push(k+OPS[op]+'?');args.push(toDb(columns[k],x))}
      else fail(400,'PGRST100','failed to parse filter ('+v+')');
    }
    const cond=tests.length?' where '+tests.join(' and '):'',out=rows=>rows.map(r=>Object.fromEntries(select.map(c=>[c,fromDb(columns[c],r[c])])));
    const back=prefer.includes('return=representation'),returning=back?' returning '+select.join(','):'';
    try{
      if(method==='GET'){
        const rows=out(db.prepare('select '+select.join(',')+' from '+table+cond+tail).all(...args));
        if(!prefer.includes('count=exact'))return [200,rows];
        const n=db.prepare('select count(*) n from '+table+cond).get(...args).n;
        return [rows.length<n?206:200,rows,{'content-range':(rows.length?'0-'+(rows.length-1):'*')+'/'+n}];
      }
      if(method==='POST'){
        const rows=Array.isArray(body)?body:[body];if(!rows.length)return [201,[]];
        const keys=Object.keys(rows[0]).map(known);
        if(rows.some(r=>Object.keys(r).sort().join()!==[...keys].sort().join()))fail(400,'PGRST102','All object keys must match');
        const on=(url.searchParams.get('on_conflict')||'').split(',').filter(Boolean).map(known),merge=prefer.includes('merge-duplicates');
        const conflict=on.length?' on conflict ('+on.join(',')+') do '+(merge?'update set '+keys.map(k=>k+'=excluded.'+k).join(','):'nothing'):'';
        const st=db.prepare('insert into '+table+' ('+keys.join(',')+') values ('+keys.map(()=>'?').join(',')+')'+conflict+returning),made=[];
        db.exec('begin');
        try{for(const r of rows){const v=keys.map(k=>toDb(columns[k],r[k]));if(back)made.push(...st.all(...v));else st.run(...v)}db.exec('commit')}catch(e){db.exec('rollback');throw e}
        return back?[201,out(made)]:[201,null];
      }
      if(method==='PATCH'){
        const keys=Object.keys(body).map(known),st=db.prepare('update '+table+' set '+keys.map(k=>k+'=?').join(',')+cond+returning),v=[...keys.map(k=>toDb(columns[k],body[k])),...args];
        if(back)return [200,out(st.all(...v))];st.run(...v);return [204,null];
      }
      if(method==='DELETE'){if(!tests.length)fail(400,'21000','DELETE requires a WHERE clause');db.prepare('delete from '+table+cond).run(...args);return [204,null]}
    }catch(e){throw trouble(e)}
    fail(405,'PGRST117','Unsupported HTTP method');
  }

  // ---- the sign-in service, the way Supabase Auth answers
  const sessions=new Map(),access=new Map(),refresh=new Map(),oops=(status,error_code,msg)=>[status,{code:status,error_code,msg}];
  const scramble=(p,salt)=>crypto.scryptSync(p,salt,32,{N:1024}).toString('hex');
  const user=id=>db.prepare('select * from auth_users where id=?').get(id),show=u=>({id:u.id,aud:'authenticated',role:'authenticated',email:u.email,app_metadata:{provider:'email',providers:['email'],...JSON.parse(u.app)},user_metadata:{},created_at:u.created_at});
  const endAll=uid=>{for(const [sid,s] of sessions)if(s.uid===uid)sessions.delete(sid)};
  const limits={token:Infinity,tries:[]};
  function newUser(email,password,app){
    if(typeof password!=='string'||password.length<6)return oops(422,'weak_password','Password should be at least 6 characters.');
    if(db.prepare('select 1 from auth_users where email=?').get(email.toLowerCase()))return oops(422,'email_exists','A user with this email address has already been registered');
    const id=crypto.randomUUID(),salt=random(8);
    db.prepare('insert into auth_users values (?,?,?,?,?,?)').run(id,email.toLowerCase(),salt,scramble(password,salt),JSON.stringify(app||{}),stamp());
    return [200,show(user(id))];
  }
  function tokens(sid){
    const s=sessions.get(sid),a='access-'+random(24),r=random(8);
    access.set(a,{sid,until:now()+36e5});refresh.set(r,{sid,used:0});s.last=r;
    return [200,{access_token:a,token_type:'bearer',expires_in:3600,expires_at:Math.floor(now()/1000)+3600,refresh_token:r,user:show(user(s.uid))}];
  }
  const open=uid=>{const sid=random(8);sessions.set(sid,{uid});return tokens(sid)};
  function auth(method,url,headers,body,role){
    const at=method+' '+url.pathname.slice('/auth/v1'.length),bearer=(headers.get('authorization')||'').replace(/^Bearer /,'');
    const mine=()=>{const t=access.get(bearer);return !t||t.until<=now()?null:sessions.get(t.sid)?{...sessions.get(t.sid),sid:t.sid}:'gone'};
    if(at==='POST /token'){
      limits.tries=limits.tries.filter(t=>t>now()-3e5);if(limits.tries.length>=limits.token)return oops(429,'over_request_rate_limit','Request rate limit reached');limits.tries.push(now());
      if(url.searchParams.get('grant_type')==='password'){
        const u=db.prepare('select * from auth_users where email=?').get(String(body.email||'').toLowerCase());
        return u&&typeof body.password==='string'&&scramble(body.password,u.salt)===u.hash?open(u.id):oops(400,'invalid_credentials','Invalid login credentials');
      }
      const r=refresh.get(body.refresh_token);
      if(!r)return oops(400,'refresh_token_not_found','Invalid Refresh Token: Refresh Token Not Found');
      if(!sessions.has(r.sid))return oops(400,'session_not_found','Session not found');
      if(r.used&&now()-r.used>1e4){sessions.delete(r.sid);return oops(400,'refresh_token_already_used','Invalid Refresh Token: Already Used')}
      if(!r.used)r.used=now();
      return tokens(r.sid);
    }
    if(at==='GET /settings')return [200,{external:{anonymous_users:false,email:true},disable_signup:true,mailer_autoconfirm:false}];
    if(at==='GET /user'){const s=mine();return !s?oops(403,'bad_jwt','invalid JWT: unable to parse or verify signature, token is expired'):s==='gone'?oops(403,'session_not_found','Session from session_id claim in JWT does not exist'):[200,show(user(s.uid))]}
    if(at==='POST /logout'){const s=mine();if(!s||s==='gone')return oops(403,'session_not_found','no session');const how=url.searchParams.get('scope')||'global';for(const [sid,x] of sessions)if(x.uid===s.uid&&(how==='global'||how==='local'&&sid===s.sid||how==='others'&&sid!==s.sid))sessions.delete(sid);return [204,null]}
    if(at==='POST /signup'){const [status,made]=newUser(String(body.email||''),body.password);return status===200?open(made.id):[status,made]}
    if(at.includes(' /admin/')){
      if(role!=='service_role')return oops(403,'not_admin','User not allowed');
      if(at==='POST /admin/users')return newUser(String(body.email||''),body.password,body.app_metadata);
      const m=/^(PUT|DELETE) \/admin\/users\/([\w-]+)$/.exec(at),u=m&&user(m[2]);
      if(!u)return oops(404,'user_not_found','User not found');
      if(m[1]==='DELETE'){endAll(u.id);db.prepare('delete from auth_users where id=?').run(u.id);return [200,{}]}
      if(body.password!==undefined){
        if(body.password.length<6)return oops(422,'weak_password','Password should be at least 6 characters.');
        const salt=random(8);db.prepare('update auth_users set salt=?,hash=? where id=?').run(salt,scramble(body.password,salt),u.id);endAll(u.id);
      }
      return [200,show(user(u.id))];
    }
    return oops(404,'not_found','The stand-in does not know '+at);
  }

  // ---- the gate in front of both: which key came with the request?
  let down=false,lost=null,losses=0,late=null,delay=0;const seen=[],silent=new Set();
  async function answer(request){
    const url=new URL(request.url),h=request.headers,cors={'access-control-allow-origin':'*'},reply=(status,body,extra)=>new Response(body===null||status===204?null:JSON.stringify(body),{status,headers:{...cors,...extra,...(body===null?{}:{'content-type':'application/json; charset=utf-8'})}});
    if(url.pathname===FUNCTION)return handler(request);
    if(request.method==='OPTIONS')return reply(200,null,{'access-control-allow-headers':'authorization, x-client-info, apikey, content-type, x-supabase-api-version','access-control-allow-methods':'GET, POST, PUT, PATCH, DELETE, OPTIONS'});
    const key=h.get('apikey'),bearer=(h.get('authorization')||'').replace(/^Bearer /,'');
    seen.push({key,path:url.pathname,method:request.method});if(seen.length>4000)seen.splice(0,2000);
    if(key!==PUBLIC&&key!==SECRET)return reply(401,{message:'Invalid API key'});
    if(bearer.startsWith('sb_'))return reply(401,{message:'Invalid JWT'});
    const role=key===SECRET?'service_role':access.has(bearer)?'authenticated':'anon';
    let body;try{const t=await request.text();body=t?JSON.parse(t):{}}catch{return reply(400,{code:'PGRST102',message:'Empty or invalid json'})}
    try{
      const [status,out,extra]=url.pathname.startsWith('/rest/v1/')?rest(request.method,url,h,body,role):url.pathname.startsWith('/auth/v1/')?auth(request.method,url,h,body,role):[404,{message:'no such path'}];
      return reply(status,out,extra);
    }catch(e){return reply(e.http||500,{code:e.code||'XX000',details:null,hint:null,message:e.message})}
  }

  // ---- the real function. Its own calls to the database and the sign-in service come straight back in here.
  const HOME='http://standin.invalid',settings={SUPABASE_URL:HOME,...(oldKeys?{SUPABASE_ANON_KEY:PUBLIC,SUPABASE_SERVICE_ROLE_KEY:SECRET}:{SUPABASE_PUBLISHABLE_KEYS:JSON.stringify({default:PUBLIC}),SUPABASE_SECRET_KEYS:JSON.stringify({default:SECRET})}),ADMIN_SETUP_CODE:setupCode,...more};
  const broken={next:null};
  const inside=async(url,init)=>{if(broken.next){const r=broken.next(url,init);if(r)return r}return answer(new Request(url,init))};
  const start=()=>createApi()({env:name=>settings[name],fetch:inside,now,keepPage,random:()=>1});
  let handler=start();

  const it={
    PUBLIC,SECRET,db,schema,settings,seen,limits,broken,answer,now,FUNCTION,
    skip:ms=>{ahead+=ms},                                  // lets time pass
    restart:()=>{handler=start()},                         // a new server that remembers nothing
    // true hangs up on every request, 'silent' takes them and never answers. Both happen in real life.
    offline:v=>{down=v;if(v!=='silent'){for(const x of silent)x.destroy();silent.clear()}},
    // Requests that fit are carried out, but their answer never arrives. Chrome repeats a request by itself when a
    // connection breaks, so losing one answer is something else than losing all of them.
    loseAnswer:(test,times=Infinity)=>{lost=test;losses=times},
    // The answers to requests that fit take that many milliseconds longer. Instead of a number it can be a promise: then
    // they wait for that, however slow the computer is.
    slow:(test,wait=0)=>{late=test;delay=wait},
    count:table=>db.prepare('select count(*) n from '+table).get().n,
    // For the Node tests: call('me',{token}) gives back {status, ...answer}
    async call(action,input={},headers={}){
      const r=await answer(new Request(HOME+FUNCTION,{method:'POST',headers:{'cf-connecting-ip':'198.51.100.7',...headers},body:JSON.stringify({action,...input})}));
      return {status:r.status,...await r.json()};
    },
    async auth(p,body,headers={},method='POST'){const r=await answer(new Request(HOME+'/auth/v1/'+p,{method,headers:{apikey:PUBLIC,...headers},body:method==='GET'?undefined:JSON.stringify(body||{})}));const t=await r.text();return {status:r.status,...(t?JSON.parse(t):{})}},
    mail:name=>name.toLowerCase()+'@players.berbs-games.invalid',
    signIn:(name,password)=>it.auth('token?grant_type=password',{email:it.mail(name),password}),
    listen:(port=0)=>new Promise((ready,no)=>{
      const server=http.createServer((req,res)=>{
        if(down==='silent'){silent.add(req.socket);return}
        if(down){req.socket.destroy();return}
        const parts=[];req.on('data',x=>parts.push(x));req.on('end',async()=>{
          await onTheWay();
          const body=Buffer.concat(parts),r=await answer(new Request('http://127.0.0.1'+req.url,{method:req.method,headers:Object.entries(req.headers).filter(([k])=>!['host','connection','content-length','transfer-encoding'].includes(k)),body:body.length?body:undefined})).catch(e=>new Response(String(e&&e.stack||e),{status:500}));
          if(lost&&losses>0&&lost(req.url+' '+body)){losses--;req.socket.destroy();return}
          if(late&&late(req.url+' '+body))await (typeof delay==='number'?new Promise(go=>setTimeout(go,delay)):delay);
          await onTheWay();
          res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
        });
      });
      server.keepAliveTimeout=6e4;   // the real service also keeps a connection open for a while
      server.once('error',no);server.listen(port,'127.0.0.1',()=>{it.server=server;it.url='http://127.0.0.1:'+server.address().port;ready(it)});
    }),
    close:()=>new Promise(done=>{if(!it.server)return done();it.server.closeAllConnections();it.server.close(done)})
  };
  return it;
}
module.exports={standin,readSchema,FUNCTION};
