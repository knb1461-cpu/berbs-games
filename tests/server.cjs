'use strict';
// Helpers for the server tests. They talk to the real server function, running on the stand-in in tools/standin.cjs.
// Every password, PIN and code in the tests is made up on the spot and works nowhere else.
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {standin}=require('../tools/standin.cjs');
const root=path.join(__dirname,'..'),source=p=>fs.readFileSync(path.join(root,p),'utf8');
const Logic=new Function(source('src/js/logic.js')+'\nreturn Logic')();
const Rules=new Function('Logic',source('src/shared/rules.js')+'\nreturn Rules')(Logic);

const word=()=>crypto.randomBytes(9).toString('base64url')+'7x';
const digits=()=>{let p;do p=Array.from(crypto.randomBytes(8),b=>b%10).join('');while(/^(\d)\1+$/.test(p));return p};

// A new account that is signed in. p.call(action, input) sends its token along.
async function join(s,username,more={}){
  const password=more.password||word(),made=await s.call('signup',{username,password,...more},more.from?{'cf-connecting-ip':more.from}:{});
  if(!made.ok)throw Error('could not sign up '+username+': '+made.message);
  return enter(s,username,password,made.code);
}
async function enter(s,username,password,code){
  const r=await s.signIn(username,password);if(!r.access_token)throw Error('could not sign in '+username+': '+JSON.stringify(r));
  const p={username,password,code,id:r.user.id,token:r.access_token,refresh:r.refresh_token,call:(action,input={},headers)=>s.call(action,{token:p.token,...input},headers)};
  return p;
}

// The same kind of key the admin page makes.
async function makeKey(label='Test drive'){
  const pair=await crypto.webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),{kty,crv,x,y,d}=await crypto.webcrypto.subtle.exportKey('jwk',pair.privateKey),id=crypto.randomBytes(10).toString('hex');
  // file is what the page would have put on the USB drive
  return {id,label,publicKey:{x,y},file:JSON.stringify({app:'berbs-games',kind:'admin-key',version:1,id,label,createdAt:new Date().toISOString(),privateKey:{kty,crv,x,y,d}}),sign:async text=>Buffer.from(await crypto.webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode(text))).toString('base64')};
}
const publicPart=k=>({id:k.id,label:k.label,publicKey:k.publicKey});
// Opens the dashboard the way the page does. "change" lets a test get one thing wrong on purpose.
async function unlock(p,{pin,key,recovery},change={}){
  const c=await p.call('admin.challenge');if(!c.ok)return c;
  const text='berbs-admin-unlock|'+c.id+'|'+c.nonce+'|'+c.player;
  return p.call('admin.unlock',{pin,challenge:c.id,...(recovery?{recovery}:{key:key.id,signature:await key.sign(change.text||text)}),...change.input});
}
async function makeAdmin(s,username='TheBoss'){
  const p=await join(s,username),pin=digits(),key=await makeKey(),r=await p.call('admin.setup',{code:s.settings.ADMIN_SETUP_CODE,pin,key:publicPart(key)});
  if(!r.ok)throw Error('could not set up the admin: '+r.message);
  p.pin=pin;p.key=key;p.codes=r.codes;p.admin=r.admin;p.boss=(action,input={})=>p.call(action,{admin:p.admin,...input});
  return p;
}

// Small but complete saves, in the shape the big games write.
const wheelie=(profile={})=>({'sfwl.save.2':JSON.stringify({profile:{cash:1500,earned:0,owned:[0],best:0,seconds:0,distance:0,tricks:0,collect:[],missions:[],career:{total:0,rep:0,runs:[0]},trip39:{done:{},found:{}},...profile},cfg:{}}),'sfwl.ranks':'[]'});
const drift=(more={})=>{const d=JSON.stringify({version:3,money:5500,earned:0,xp:0,best:0,total:0,distance:0,combo:1,runs:0,jobs:0,wins:0,events:0,owned:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],...more});return {'portAzure.save.v3':d,'portAzure.save.v3.backup':d}};
const pool=(more={})=>{const d=JSON.stringify({v:1,n:1,coins:100,earned:0,sets:[1,2,3].map(i=>({name:'Loadout '+i,gear:null})),lessons:[0,0,0,0,0,0],lessonsPaid:false,secrets:{},best:{crazy:0,china:0,run:0,combo:0},stats:{racks:0,wins:0,won:{rookie:0,regular:0,expert:0},crazy:0,china:0,pots:0},last:null,resume:null,layouts:[null,null,null],china:{hit:false,scenes:[]},welcomed:true,...more});return {'pool24z.save.1':d,'pool24z.save.1.backup':d}};

module.exports={standin,Rules,Logic,root,source,word,digits,join,enter,makeKey,publicPart,unlock,makeAdmin,wheelie,drift,pool};
