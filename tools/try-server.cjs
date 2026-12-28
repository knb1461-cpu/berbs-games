'use strict';
// Tries the real account server from the outside, the way the website uses it:
//   node tools/try-server.cjs                                 takes the address from src/data/backend.json
//   node tools/try-server.cjs <address> <publishable key>     or from here, before the website knows it
// It makes two accounts with made-up names, does everything a player can do, and deletes both again. It needs no secret
// key, no PIN and no password of yours, and it touches nobody else's account. The dashboard has to be tried by hand.
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual}=require('node:util');
const {buildApi,root}=require('./build.cjs');
const source=p=>fs.readFileSync(path.join(root,p),'utf8');
const Rules=new Function(source('src/js/logic.js')+'\n'+source('src/shared/rules.js')+'\nreturn Rules')();
const TABLES=[...source('backend/schema.sql').matchAll(/create table if not exists public\.(\w+)/g)].map(m=>m[1]);
const NEWEST=/const VERSION='(\w+)'/.exec(buildApi())[1];
const FUNCTION='/functions/v1/berbs-api',WEBSITE='https://website.example',H='berbs.games.';

// Answers with the number of things that are wrong.
async function tryServer({url,key,web=fetch,say=console.log}){
  let bad=0;const took=[];
  const no=text=>{throw Error(text)},same=(a,b,text)=>isDeepStrictEqual(a,b)||no(text||'got '+JSON.stringify(a)+' instead of '+JSON.stringify(b));
  async function check(label,fn,help){
    try{await fn();say('PASS  '+label);return true}
    catch(e){bad++;say('FAIL  '+label+'\n      '+String(e&&e.cause&&e.cause.code||e&&e.message||e).slice(0,300)+(help?'\n      '+help:''));return false}
  }
  const read=async r=>{const text=await r.text();let data=null;try{data=JSON.parse(text)}catch{}return {status:r.status,text,data,headers:r.headers}};
  async function call(p,action,input={}){
    const from=performance.now(),r=await read(await web(url+FUNCTION,{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8',origin:WEBSITE},body:JSON.stringify({...input,action,...(p&&p.token?{token:p.token}:{})})}));
    if(action==='saves.put'||action==='saves.get')took.push(performance.now()-from);
    return Rules.isObject(r.data)?r.data:{ok:false,code:'status '+r.status,message:r.text.slice(0,120)};
  }
  const must=async(...a)=>{const r=await call(...a);return r.ok===true?r:no(a[1]+' was refused: '+r.code+', '+r.message)};
  const auth=async(path_,body,method='POST')=>{const r=await read(await web(url+'/auth/v1/'+path_,{method,headers:{apikey:key,'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}));return Rules.isObject(r.data)?{...r.data,status:r.status}:{status:r.status}};
  async function signIn(p,password=p.passwords[0]){
    const r=await auth('token?grant_type=password',{email:p.name.toLowerCase()+'@players.berbs-games.invalid',password});
    if(!r.access_token)return false;
    p.token=r.access_token;p.refresh=r.refresh_token;return true;
  }

  // ---- is everything in its place?
  let version='';
  const there=await check('the server function answers and finds its tables',async()=>{
    const r=await read(await web(url+FUNCTION)),h=r.data;
    if(r.status===401)no('It asks for a login before it even starts. Switch its JWT check off: Edge Functions, berbs-api, Details.');
    if(r.status===404)no('There is no function called berbs-api in this project.');
    if(!Rules.isObject(h)||h.app!=='berbs-games')no('Something else answered: '+r.status+' '+r.text.slice(0,100));
    if(h.ok!==true)no(h.database);
    version=h.version;
  });
  if(!there){say('\nNothing else can work before that is right.');return bad}
  await check('it runs the newest version of the code',()=>version===NEWEST||no('It runs '+version+', this folder has '+NEWEST+'. Copy backend/berbs-api/index.ts to Supabase again.'));
  await check('the sign-in switches are right',async()=>{
    const s=await auth('settings',null,'GET'),on=s.external||{};
    const wrong=[[s.disable_signup!==true,'"Allow new users to sign up" has to be off, the website has its own way in'],[on.email!==true,'the Email provider has to be on'],[on.anonymous_users===true,'"Allow anonymous sign-ins" has to be off']].filter(w=>w[0]).map(w=>w[1]);
    if(wrong.length)no('Authentication, Sign In / Providers: '+wrong.join(', and ')+'.');
  });
  // Tries to read every table and to write into three, with nothing but the key that everybody can see in the website.
  async function closed(token){
    const headers={apikey:key,'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},open=[];
    await Promise.all(TABLES.map(async t=>{if((await read(await web(url+'/rest/v1/'+t+'?select=*&limit=1',{headers}))).status<300)open.push(t)}));
    for(const t of ['achievements','site_settings','admin_log'])if((await read(await web(url+'/rest/v1/'+t,{method:'POST',headers,body:'{}'}))).status<300)open.push(t+' (writing)');
    if(open.length)no('Open to everybody: '+open.join(', ')+'. Run backend/schema.sql again, and take the website offline until this is right.');
  }
  await check('nobody can reach the tables with the public key',()=>closed());
  await check('the website is allowed to talk to it from its own address',async()=>{
    const fine=v=>v==='*'||v===WEBSITE,a=await web(url+FUNCTION,{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8',origin:WEBSITE},body:'{"action":"content"}'});
    const b=await web(url+'/auth/v1/token?grant_type=password',{method:'OPTIONS',headers:{origin:WEBSITE,'access-control-request-method':'POST','access-control-request-headers':'apikey,content-type'}});
    if(!fine(a.headers.get('access-control-allow-origin')))no('the server function does not allow it');
    if(!fine(b.headers.get('access-control-allow-origin')))no('the sign-in service does not allow it');
  });
  await check('announcements and settings can be read',async()=>same(typeof (await must(null,'content')).settings.saving,'boolean'));

  // ---- two players who do not exist
  const [a,b]=[1,2].map(()=>({name:'Try_'+crypto.randomBytes(6).toString('hex'),passwords:[crypto.randomBytes(12).toString('base64url')+'7x']})),made=[];
  const joined=await check('two new players can join, and a name is taken only once',async()=>{
    for(const p of [a,b]){made.push(p);p.code=(await must(null,'signup',{username:p.name,password:p.passwords[0]})).code}
    same((await call(null,'signup',{username:a.name.toUpperCase(),password:b.passwords[0]})).code,'taken');
  });
  if(joined){
    await check('they can sign in, and a wrong password does not work',async()=>{
      for(const p of [a,b])if(!await signIn(p))no('the right password was refused');
      if(await signIn({...a},'not-'+a.passwords[0]))no('a wrong password got in');
      same((await must(a,'me')).player.username,a.name);
    });
    await check('a sign-in can be renewed, so nobody is thrown out after an hour',async()=>{
      const r=await auth('token?grant_type=refresh_token',{refresh_token:a.refresh});if(!r.access_token)no('refused with status '+r.status);
      a.token=r.access_token;await must(a,'me');
    });
    await check('being signed in does not open the tables either',()=>closed(a.token));

    // ---- saves
    const ride=(cash,more={})=>({'sfwl.save.2':JSON.stringify({profile:{cash,earned:cash,name:'Zoë "the" Duck \\ 🦆',owned:[0],best:6,distance:900,...more},cfg:{}}),'sfwl.ranks':'[]'});
    const put=(p,slot,items,base)=>call(p,'saves.put',{slot,items,base,build:'2026.12.22',device:'Test'}),get=async(p,slot)=>(await must(p,'saves.get',{slot})).saves[0];
    let rev=0;
    await check('a save goes up and comes down exactly the same, and the first achievement is there',async()=>{
      const r=await put(a,'wheelie',ride(2000),0);if(!r.ok)no(r.message);
      const now=await get(a,'wheelie');rev=now.rev;same(now.items,ride(2000),'the save came back different');same(r.won,['wheelie-first']);
    });
    await check('six computers save at the same moment: one wins, five are told',async()=>{
      const all=await Promise.all([1,2,3,4,5,6].map(i=>put(a,'wheelie',ride(3000+i),rev)));
      same([all.filter(r=>r.ok).length,all.filter(r=>r.code==='conflict').length],[1,5]);rev=(await get(a,'wheelie')).rev;
    });
    await check('an older version of the save can be brought back',async()=>{
      const [copy]=(await must(a,'saves.history',{slot:'wheelie'})).copies;if(!copy)no('there is no older version');
      const r=await must(a,'saves.restore',{slot:'wheelie',id:copy.id,base:rev});rev=r.save.rev;same((await get(a,'wheelie')).items,ride(2000),'something else came back');
    });
    await check('a very big save fits',async()=>{
      const big=ride(2000,{art:'x'.repeat(700000)}),r=await put(a,'wheelie',big,rev);if(!r.ok)no(r.message);
      rev=r.save.rev;same((await get(a,'wheelie')).items,big,'the big save came back different');
    });
    await check('records only get better',async()=>{
      const r=await put(a,'minis',{[H+'best.snake']:'200'},0);if(!r.ok)no(r.message);
      same((await put(a,'minis',{[H+'best.snake']:'50',[H+'best.pig']:'9999'},1)).items,{[H+'best.snake']:'200'});
    });
    await check('one player cannot see or touch what belongs to another',async()=>{
      same((await must(b,'me')).saves,[]);same((await must(b,'saves.get',{slot:'wheelie'})).saves,[]);
      const [copy]=(await must(a,'saves.history',{slot:'wheelie'})).copies;same((await call(b,'saves.restore',{slot:'wheelie',id:copy.id,base:0})).ok,false);
      same((await call({token:'x'.repeat(60)},'me')).code,'signed-out');
    });
    await check('"Download everything" has the player\'s own things and nobody else\'s',async()=>{
      const all=(await must(a,'account.export')).data;same(all.player.username,a.name);same(all.saves.map(s=>s.slot).sort(),['minis','wheelie']);
      if(JSON.stringify(all).toLowerCase().includes(b.name.toLowerCase()))no('the other player is in it');
    });

    // ---- getting in and out
    await check('a new password signs out every other device',async()=>{
      const next=crypto.randomBytes(12).toString('base64url')+'7x';same((await call(a,'account.password',{password:'not-it-at-all',next})).code,'password');
      a.passwords.unshift(next);await must(a,'account.password',{password:a.passwords[1],next});
      same((await call(a,'me')).code,'signed-out','the old sign-in still works');
      if(await signIn({...a},a.passwords[1]))no('the old password still works');if(!await signIn(a))no('the new password does not work');
    });
    await check('the recovery code works once',async()=>{
      const next=crypto.randomBytes(12).toString('base64url')+'7x';b.passwords.unshift(next);
      const r=await must(null,'recover',{username:b.name,code:b.code,password:next});if(!r.code||r.code===b.code)no('there is no new code');
      same((await call(null,'recover',{username:b.name,code:b.code,password:next+'1'})).code,'code');if(!await signIn(b))no('the new password does not work');
    });
  }

  // ---- everything goes away again
  await check('both accounts can be deleted, and nobody can sign in to them any more',async()=>{
    const left=[];
    for(const p of made){
      let password='';for(const x of p.passwords)if(!password&&await signIn(p,x))password=x;
      if(!password){if(p.code)left.push(p.name);continue}
      await call(p,'account.delete',{password});if(await signIn(p,password))left.push(p.name);
    }
    if(left.length)no('Still there: '+left.join(', ')+'. In Supabase under Authentication, Users, you can delete them by hand.');
  });
  const middle=took.sort((x,y)=>x-y)[took.length>>1];if(middle)say('INFO  saving and loading takes about '+Math.round(middle)+' ms');
  return bad;
}

module.exports={tryServer};
if(require.main===module){
  const [url,key]=process.argv.slice(2),b=url||key?{url,key}:JSON.parse(source('src/data/backend.json'));
  if(/secret|service/i.test(b.key||''))console.error('That is the SECRET key. This test does not need it. Never type it anywhere, and make a new one in Supabase if somebody could have seen it.');
  else if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(b.url||'')||!/^sb_publishable_[\w-]{10,}$/.test(b.key||''))
    console.error('Which server? Put its address and publishable key into src/data/backend.json, or type them behind the command:\n  node tools/try-server.cjs https://abcdefgh.supabase.co sb_publishable_...');
  else{tryServer(b).then(bad=>{console.log(bad?'\n'+bad+(bad>1?' things need':' thing needs')+' a look before players come.':'\nEverything works. The two test accounts are gone again.');process.exitCode=bad?1:0});return}
  process.exitCode=1;
}
