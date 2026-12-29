'use strict';
// A small web server for looking at the site on your own computer.
//   node tools/serve.cjs            then open http://localhost:8080
//   PORT=9000 in the environment picks another port
// Only this computer can reach it. The real site does not need it: GitHub Pages serves the files there.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.cjs':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf'};

// extra adds pages that are not files, for example {'/old.html': text}. The browser tests use it.
function serve({port=8080,extra={}}={}){
  const server=http.createServer((req,res)=>{
    const send=(status,type,body)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(body)};
    const plain='text/plain; charset=utf-8';
    if(req.method!=='GET'&&req.method!=='HEAD')return send(405,plain,'Only reading is possible here');
    let name;try{name=decodeURIComponent(req.url.split('?')[0])}catch{return send(400,plain,'Bad address')}
    if(name.endsWith('/'))name+='index.html';
    if(Object.prototype.hasOwnProperty.call(extra,name))return send(200,TYPES[path.extname(name).toLowerCase()]||TYPES['.html'],extra[name]);
    const file=path.join(root,name),inside=path.relative(root,file);
    // Nothing outside this folder, and no hidden files such as .git or .env.
    if(!inside||path.isAbsolute(inside)||inside.split(/[\\/]/).some(part=>part.startsWith('.')))return send(403,plain,'Not allowed');
    fs.readFile(file,(error,data)=>error?send(404,plain,'Not found'):send(200,TYPES[path.extname(file).toLowerCase()]||'application/octet-stream',data));
  });
  return new Promise((ready,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',()=>ready(server))});
}

module.exports={serve};
if(require.main===module){
  serve({port:Number(process.env.PORT||8080)}).then(s=>console.log("Berb's Games is on http://localhost:"+s.address().port+'  (Ctrl+C stops it)'),
    e=>{console.error(e.code==='EADDRINUSE'?'That port is already in use. Set PORT to another number.':e.message);process.exitCode=1});
}
