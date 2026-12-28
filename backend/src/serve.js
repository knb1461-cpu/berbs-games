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
