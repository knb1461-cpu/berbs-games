'use strict'
// Optional same-origin room service for the Berb's Games site, Node 20+.
// No accounts, player names, chat text, contact details or saved inventories are collected.
const http=require('node:http')
const path=require('node:path')
const fs=require('node:fs')
const {randomBytes,randomInt}=require('node:crypto')
// Only exchange compact numeric ride snapshots. Never transmit a player's save, name or inventory.
const phrases39=['','On my way','Ready?','Nice landing!','Meet at Mission Garage','Follow me','Need a hand?','Good game!','Photo stop','Wait up!'];
function validPose39(s){
 if(!s||typeof s!=='object')return false;
 const numbers=(a,n,limit)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<limit);
 if(s.kit&&(!numbers(s.kit,8,16777216)||!numbers(s.outfit,13,16777216)||!numbers(s.motion,25,1e9)||!s.kit.concat(s.outfit).every(k=>Number.isInteger(k)&&k>=0)||s.motion.slice(2).some(v=>Math.abs(v)>1000)||s.motion.slice(8).some(v=>Math.abs(v)>1.1)))return false;
 if(s.park&&!numbers(s.park,4,4000))return false;
 if(![s.x,s.y,s.z,s.h,s.a,s.v,s.sag,s.bar,s.gas,s.brake,s.lean,s.spin,s.air,s.best,s.seconds,s.score,s.trick,s.vote,s.say,s.job,s.n,s.id,s.diff,s.paint,s.shirt,s.rim,s.helmet,s.tag,s.stop].every(Number.isFinite))return false;
 return Math.abs(s.bar)<1&&Math.abs(s.air)<7&&Math.abs(s.lean)<1&&Math.abs(s.spin)<1e9&&Math.abs(s.x)<=2700&&Math.abs(s.z)<=2700&&Math.abs(s.y)<600&&Math.abs(s.v)<404&&Math.abs(s.a)<=120&&Math.abs(s.h)<1e6&&s.sag>=0&&s.sag<1&&s.seconds>=0&&s.seconds<86400&&s.best>=0&&s.best<=86400&&s.score>=0&&s.score<1e9&&[s.paint,s.rim,s.shirt,s.helmet].every(v=>Number.isInteger(v)&&v>=0&&v<=0xffffff)&&[s.n,s.id,s.trick,s.diff,s.say,s.vote,s.job,s.stop].every((v,i)=>Number.isInteger(v)&&v>=0&&v<[1000000,36,19,5,phrases39.length,1000000,16,5][i])&&(!s.rag||Array.isArray(s.rag)&&s.rag.length===15&&s.rag.every(b=>Array.isArray(b)&&b.length===3&&b.every(v=>Number.isFinite(v)&&Math.abs(v)<4000)))
}

function makeLobby(){
 const rooms=new Map(), sessions=new Map()
 function close(token){
  const user=sessions.get(token)
  if(user){
   const room=user.room
   room.users.delete(token)
   if(!room.users.size)rooms.delete(room.name)
   sessions.delete(token)
  }
 }
 function expire(t=Date.now()){
  for(const [token,u] of sessions)if(t-u.at>90000)close(token)
 }
 function reject(error){throw new Error(error)}
 function dispatch(data,t=Date.now()){
  const {op,name,pass='',token,diff,ranked,s}=data
  if(op==='list')return {rooms:Array.from(rooms.values()).filter(r=>!r.pass).map(r=>({name:r.name,ranked:r.ranked,diff:r.diff,size:r.users.size}))}
  if(op==='create'||op==='join'){
   if(typeof name!=='string'||!/^[A-Za-z0-9 _-]{2,24}$/.test(name)||typeof pass!=='string'||pass.length>32||!Number.isInteger(diff)||diff<0||diff>4)reject('Check the name, passcode and difficulty.')
   if(op==='create'){
    if(rooms.size>=64||rooms.has(name))reject('Room name unavailable.')
    rooms.set(name,{users:new Map(),name,pass,ranked:!!ranked,diff})
   }
   const room=rooms.get(name)
   if(!room||room.pass!==pass)reject('Check the room or passcode.')
   if(room.users.size>=12)reject('This room is full.')
   if(room.ranked&&room.diff!==diff)reject('Match the room difficulty first.')
   let n=randomInt(10000,999999)
   while([...room.users.values()].some(u=>u.n===n))n=randomInt(10000,999999)
   const id=randomBytes(24).toString('hex'),u={n,room,at:t,hold:0,best:0}
   sessions.set(id,u);room.users.set(id,u)
   return {token:id,n,ranked:room.ranked,diff:room.diff}
  }
  if(op==='leave'){close(token);return {left:true}}
  const u=sessions.get(token)
  if(!u||op!=='sync')reject('Join a room first.')
  if(!validPose39(s)||s.n!==u.n||u.room.ranked&&u.room.diff!==s.diff)reject('Invalid ride state.')
  let dt=(t-u.at)/1000,old=u.pose
  if(old&&dt<.045)reject('Update too early.')
  const gap=old?Math.hypot(s.x-old.x,s.z-old.z):0
  const continuous=old&&old.diff===s.diff&&dt<=.65&&gap<5+dt*(6+Math.max(Math.abs(old.v),Math.abs(s.v)))&&Math.abs(s.a-old.a)<18+dt*220
  if(old&&old.diff!==s.diff)u.best=0
  if(continuous&&!s.stop&&s.seconds>0&&s.a>3&&s.a<85&&s.v>1&&gap>.02)u.hold+=dt
  else {
   if(continuous&&!s.stop&&s.a<=3&&old.a<25)u.best=Math.max(u.best,u.hold)
   u.hold=0
  }
  u.at=t
  u.pose={...s,seconds:u.hold,best:u.best}
  return {best:u.best,peers:[...u.room.users.values()].filter(v=>v!==u&&v.pose&&t-v.at<850).map(v=>v.pose)}
 }
 return {dispatch,expire}
}
module.exports={makeLobby}
if(require.main===module){
 const game=fs.readFileSync(path.join(__dirname,'..','index.html'))
 const lobby=makeLobby(),rates=new Map()
 setInterval(()=>{lobby.expire();rates.clear()},10000).unref()
 http.createServer((req,res)=>{
  const send=(status,payload)=>{
   if(res.writableEnded)return
   res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
   res.end(JSON.stringify(payload))
  }
  if(req.method==='GET'&&['/','/index.html'].includes(req.url)){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer'});res.end(game);return
  }
  if(req.method!=='POST'||req.url!=='/api/crew39')return send(404,{error:'No such route.'})
  if(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return send(403,{error:'Use this site to join.'})
  const ip=req.socket.remoteAddress
  let limit=rates.get(ip)||{all:0,joins:0}
  rates.set(ip,limit)
  if(++limit.all>1600)return send(429,{error:'Try again shortly.'})
  let parts=[],bytes=0
  req.on('data',buf=>{bytes+=buf.length;if(bytes>4096)send(413,{error:'State too large.'});else parts.push(buf)})
  req.on('end',()=>{
   if(res.writableEnded)return
   try{
    const data=JSON.parse(Buffer.concat(parts).toString())
    if(['join','create'].includes(data.op)&&++limit.joins>24)return send(429,{error:'Wait a few seconds.'})
    send(200,lobby.dispatch(data))
   }catch(e){send(400,{error:e instanceof SyntaxError||e instanceof TypeError?'Bad room data.':e.message})}
  })
 }).listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1')
}
