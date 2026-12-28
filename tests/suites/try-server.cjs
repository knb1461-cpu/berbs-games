'use strict';
// tools/try-server.cjs is for the real server. Here it gets the stand-in: once as it should be, and then broken in
// different ways, because a test that never complains is worth nothing.
const {suite}=require('../driver.cjs'),{standin}=require('../server.cjs'),{tryServer}=require('../../tools/try-server.cjs'),{preview}=require('../../tools/preview.cjs');
(async()=>{const t=suite('The test for the real server');
  const URL_='https://abcdefgh.supabase.co',json=(status,body)=>new Response(JSON.stringify(body),{status});
  // outside changes what the tool gets to see, inside what the server function gets from the database and the sign-in service
  async function run({outside,inside,setup}={}){
    const s=standin(),lines=[],keys=new Set();if(setup)setup(s);if(inside)s.broken.next=(u,i)=>inside(s,String(u),i);
    const bad=await tryServer({url:URL_,key:s.PUBLIC,say:x=>lines.push(x),web:async(u,i={})=>{const k=new Headers(i.headers).get('apikey');if(k)keys.add(k);return outside&&await outside(s,String(u),i)||s.answer(new Request(u,i))}});
    s.broken.next=null;return {s,bad,lines,failed:lines.filter(l=>l.startsWith('FAIL')).join('\n'),keys:[...keys]};
  }
  await t('a server that works passes, and nothing is left behind',async()=>{
    const r=await run();t.same([r.bad,r.failed],[0,'']);t.ok(r.lines.length>=20,'only '+r.lines.length+' lines');t.same(r.keys,[r.s.PUBLIC],'it used another key');
    for(const table of ['auth_users','players','saves','save_history','achievements','admins'])t.same(r.s.count(table),0,'left in '+table);
  });
  await t('it says what is missing when the function cannot work at all, and stops there',async()=>{
    const fn=body=>({outside:(s,u)=>u.includes('/functions/')?body():null});
    for(const [change,says] of [[fn(()=>json(401,{code:401,message:'Missing authorization header'})),/JWT check off/],[fn(()=>json(404,{message:'x'})),/no function called berbs-api/],[fn(()=>new Response('<html>',{status:200})),/Something else answered/],[fn(()=>{throw Object.assign(TypeError('fetch failed'),{cause:{code:'ENOTFOUND'}})}),/ENOTFOUND/],
      [{inside:(s,u)=>u.includes('site_settings')?json(404,{code:'PGRST205'}):null},/missing: run backend\/schema\.sql/]]){const r=await run(change);t.same(r.bad,1);t.ok(says.test(r.failed),r.failed);t.same(r.s.count('auth_users'),0)}
  });
  const BROKEN=[
    ['an older version of the code',/Copy backend\/berbs-api\/index\.ts/,{outside:async(s,u,i)=>u.includes('/functions/')&&!i.method?json(200,{...await (await s.answer(new Request(u,i))).json(),version:'000000000000'}):null}],
    ['sign-ups at the sign-in service left on',/"Allow new users to sign up" has to be off/,{outside:(s,u)=>u.endsWith('/settings')?json(200,{disable_signup:false,external:{email:true}}):null}],
    ['the Email provider switched off',/Email provider has to be on/,{outside:(s,u)=>u.endsWith('/settings')?json(200,{disable_signup:true,external:{email:false}}):null}],
    ['one table that everybody can read',/Open to everybody: admins\./,{outside:(s,u,i)=>u.includes('/rest/v1/admins?')&&!new Headers(i.headers).has('authorization')?json(200,[]):null}],
    ['a table that opens for whoever is signed in',/Open to everybody: players\./,{outside:(s,u,i)=>u.includes('/rest/v1/players?')&&new Headers(i.headers).has('authorization')?json(200,[]):null}],
    ['a table that everybody can write into',/achievements \(writing\)/,{outside:(s,u,i)=>u.endsWith('/rest/v1/achievements')&&i.method==='POST'?json(201,null):null}],
    ['a server that the website may not talk to',/sign-in service does not allow it/,{outside:(s,u,i)=>i.method==='OPTIONS'?new Response(null,{status:204}):null}],
    ['two saves that both win',/six computers/,{inside:(s,u,i)=>i.method==='PATCH'&&/\/saves\?.*rev=eq/.test(u)?s.answer(new Request(u.replace(/&rev=eq\.\d+/,''),i)):null}],
    ['a database that cuts long saves',/a very big save fits/,{inside:(s,u,i)=>i.method==='PATCH'&&/\/saves\?/.test(u)&&i.body.length>500000?json(413,{message:'too large'}):null}],
    ['a sign-in that survives a new password',/the old sign-in still works/,{setup:s=>{s.kept=new Map()},inside:(s,u,i)=>{
      if(!u.endsWith('/auth/v1/user'))return null;const k=i.headers.Authorization;
      return s.answer(new Request(u,i)).then(async r=>{const x=await r.text();if(r.ok)s.kept.set(k,x);return s.kept.has(k)?new Response(s.kept.get(k)):new Response(x,{status:r.status})})}}],
    ['accounts that cannot be deleted',/Still there: Try_\w+, Try_\w+\. In Supabase/,{inside:(s,u,i)=>i.method==='DELETE'&&u.includes('/admin/users/')?json(500,{}):null}]
  ];
  for(const [what,says,change] of BROKEN)await t('it notices '+what,async()=>{
    const r=await run(change);t.ok(r.bad>0,'it said that all is well');t.ok(says.test(r.failed),r.failed.slice(0,300));
    if(!what.includes('deleted'))t.same([r.s.count('auth_users'),r.s.count('players')],[0,0],'test accounts are left');
  });
  await t('the preview starts, says that it is a test server, and passes the same test over the network',async()=>{
    const p=await preview({port:0}),lines=[];
    try{
      for(const page of ['','admin.html']){const html=await (await fetch(p.url+page)).text();t.ok(html.includes('const BACKEND={"url":"'+p.s.url+'","key":"'+p.s.PUBLIC+'","test":true};'),'wrong server in /'+page);t.ok(!html.includes(p.setupCode)&&!html.includes(p.s.SECRET),'a secret is in /'+page)}
      t.same((await (await fetch(p.s.url+p.s.FUNCTION)).json()).adminSetup,'a set-up code is set');t.same(await tryServer({url:p.s.url,key:p.s.PUBLIC,say:x=>lines.push(x)}),0,lines.join('\n'));
    }finally{await p.close()}
  });
  process.exitCode=t.done()?1:0;
})();
