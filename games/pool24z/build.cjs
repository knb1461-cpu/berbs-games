'use strict';
// Puts src/ together into files a normal web page can load: index.html, pool24z.css, pool24z.js, icon.svg and parts/*.js.
//   node games/pool24z/build.cjs           writes the public game
//   build({test:true, out})                 the same game with its insides open, for tests only. It is never written into the project.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const HERE=__dirname,SRC=path.join(HERE,'src'),ENTRY='main.js';
// These are loaded when needed. Everything they share with the game stays in the game.
const PARTS=()=>[...fs.readdirSync(path.join(SRC,'rooms')).filter(f=>f.endsWith('.js')&&f!=='bay.js').map(f=>'rooms/'+f),...(fs.existsSync(path.join(SRC,'show/china.js'))?['show/china.js']:[])];

const read=f=>fs.readFileSync(path.join(SRC,f),'utf8').replace(/\r\n/g,'\n');
const IMPORT=/^import\s+(?:(\{[^}]*\})|\*\s+as\s+(\w+))\s+from\s+'([^']+)';?[ \t]*$/gm,LAZY=/import\('(\.[^']+)'\)/g;
const from=(file,to)=>path.posix.normalize(path.posix.join(path.posix.dirname(file),to));

function links(file){const t=read(file),out=[];for(const m of t.matchAll(IMPORT))out.push(from(file,m[3]));for(const m of t.matchAll(LAZY))out.push(from(file,m[1]));return out}
// All files a file needs, the needed ones first
function order(file,skip=new Set(),done=[],path=[]){
  if(done.includes(file)||skip.has(file))return done;if(path.includes(file))return done;for(const f of links(file))order(f,skip,done,[...path,file]);done.push(file);return done;
}
async function wrap(file){
  const names=Object.keys(await import(pathToFileURL(path.join(SRC,file)).href));let t=read(file);
  t=t.replace(IMPORT,(_,list,all,to)=>{const m=`$('${from(file,to)}')`;return all?`const ${all}=${m};`:`const ${list.replace(/\s+as\s+/g,':')}=${m};`}).replace(LAZY,(_,to)=>`Promise.resolve($('${from(file,to)}'))`);
  t=t.replace(/^export \{[^}]*\};?[ \t]*$/gm,'').replace(/^export (const|let|function\*?|class|async function)/gm,'$1');if(/^\s*(import|export)\s/m.test(t))throw new Error(file+': an import or export is written in a way the builder does not know');
  t=t.split('\n').filter(l=>!/^\s*\/\//.test(l)&&l.trim()).map(l=>l.replace(/^[ \t]+/,'')).join('\n');
  return `def('${file}',()=>{\n${t}\nreturn {${names.join(',')}}});\n`;
}
const BASE=`const defs={},made={};const def=(n,f)=>{defs[n]=f},$=n=>made[n]||(made[n]=defs[n]?defs[n]():(()=>{throw new Error('missing '+n)})());
const P=globalThis.POOL24Z={add(name,f){f(def,$);waits[name]&&waits[name]($(name+'.js'))},load(name,turn){return new Promise((yes,no)=>{waits[name]=yes;const s=document.createElement('script');s.src='parts/'+name.split('/').pop()+'.js?b='+BUILD+(turn?'&t='+turn:'');s.onerror=()=>{s.remove();no(new Error('not loaded: '+name))};document.head.append(s)})}},waits={};
`;

async function build({test=false,out=HERE,write=true}={}){
  const {GAME}=await import(pathToFileURL(path.join(SRC,'data.js')).href),{favicon}=await import(pathToFileURL(path.join(SRC,'dom.js')).href),files={},core=order(ENTRY),stamp=GAME.build.replace(/\D/g,'');
  const body=[];for(const f of core)body.push(await wrap(f));
  files['pool24z.js']=`/* ${GAME.title} ${GAME.version} ${GAME.stage}, build ${GAME.build}. Made from games/pool24z/src by build.cjs: change the files there. */\n(()=>{'use strict';\nconst BUILD='${stamp}';\n${BASE}${body.join('')}${test?`globalThis.INSIDE={get:$};\n`:''}const app=$('main.js').begin();${test?'globalThis.INSIDE.app=app;':''}\n})();\n`;
  for(const p of PARTS()){const list=order(p,new Set(core)),b=[];for(const f of list)b.push(await wrap(f));files['parts/'+path.posix.basename(p)]=`POOL24Z.add('${p.replace(/\.js$/,'')}',(def,$)=>{'use strict';\n${b.join('')}});\n`}
  // The font travels inside of the style sheet, because browsers block font files when the page was opened with a double click.
  files['pool24z.css']=read('style.css').replace('url(pool24z.ttf)',`url(data:font/ttf;base64,${fs.readFileSync(path.join(SRC,'pool24z.ttf')).toString('base64')})`);files['icon.svg']=favicon()+'\n';
  files['index.html']=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${GAME.title}</title>
<meta name="description" content="${GAME.title}: a 3D pool game for Chromebook and Windows PC. Eight-ball against the computer, a score attack with eight twists, China Mode, practice and lessons.">
<meta name="theme-color" content="#0b1326">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="pool24z.css?b=${stamp}">
</head>
<body>
<canvas id="table" aria-label="The pool table"></canvas>
<div id="ui"></div>
<noscript><p style="padding:2rem;color:#f4ecd8">${GAME.title} is a game made with JavaScript. Please switch it on in your browser.</p></noscript>
<script src="pool24z.js?b=${stamp}"></script>
</body>
</html>
`;
  if(write)for(const f in files){const to=path.join(out,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,files[f])}
  return files;
}
module.exports={build};
if(require.main===module)build().then(f=>{for(const k in f)console.log(String(Math.round(Buffer.byteLength(f[k])/1024)).padStart(6)+' KB  '+k)}).catch(e=>{console.error(e);process.exitCode=1});
