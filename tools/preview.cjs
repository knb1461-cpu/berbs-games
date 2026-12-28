'use strict';
// The whole website with accounts, cloud saves and the dashboard switched on, on this computer only:
//   node tools/preview.cjs          then open http://localhost:8090
//   PORT=9000 in the environment picks another port. The account server takes the one after it.
// The account server is the stand-in from tools/standin.cjs. It keeps everything in memory, so all accounts are gone when
// this stops, and nothing leaves this computer. Every page says "test server", so nobody takes it for the real website.
const crypto=require('node:crypto');
const {standin}=require('./standin.cjs'),{build,buildAdmin}=require('./build.cjs'),{serve}=require('./serve.cjs');

async function preview({port=8090}={}){
  const setupCode='preview-'+crypto.randomBytes(8).toString('hex'),s=standin({setupCode});
  await s.listen(port&&port+1);
  const backend={url:s.url,key:s.PUBLIC,test:true};
  let web;
  try{web=await serve({port,extra:{'/index.html':build({backend}),'/admin.html':buildAdmin({backend})}})}catch(e){await s.close();throw e}
  return {s,setupCode,url:'http://localhost:'+web.address().port+'/',close:async()=>{web.closeAllConnections();web.close();await s.close()}};
}

module.exports={preview};
if(require.main===module)preview({port:Number(process.env.PORT||8090)}).then(p=>console.log(
  'The preview is running. Stop it with Ctrl+C. All accounts in it are gone then.\n\n  Website      '+p.url+'\n  Dashboard    '+p.url+'admin.html\n  Set-up code  '+p.setupCode+'\n\nFor the dashboard, first create an account on the website.'),
  e=>{console.error(e.code==='EADDRINUSE'?'That port is already in use. Is the preview running already? Set PORT to another number.':e.message);process.exitCode=1});
