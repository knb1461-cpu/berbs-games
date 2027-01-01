'use strict';
// Puts src/ together into files a normal web page can load: pool24z.css, pool24z.js, icon.svg and parts/*.js. The page itself,
// index.html, is not made here: it stays exactly as it is. Only tests get their own copy of it.
//   node games/pool24z/build.cjs           writes the public game
//   build({test:true, out})                 the same game with its insides open, for tests only. It is never written into the project.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const HERE=__dirname,SRC=path.join(HERE,'src'),ENTRY='main.js';
// These are loaded when needed. Everything they share with the game stays in the game.
const listed=(d,but=[])=>fs.existsSync(path.join(SRC,d))?fs.readdirSync(path.join(SRC,d)).filter(f=>f.endsWith('.js')&&!but.includes(f)).map(f=>d+'/'+f):[];
const PARTS=()=>[...listed('rooms',['bay.js']),...listed('maps'),'show/china.js',...(fs.existsSync(path.join(SRC,'chaos/mayhem.js'))?['chaos/mayhem.js']:[])];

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
  const {GAME}=await import(pathToFileURL(path.join(SRC,'data.js')).href),{favicon}=await import(pathToFileURL(path.join(SRC,'dom.js')).href),files={},core=order(ENTRY),stamp=(GAME.rev||GAME.build).replace(/\D/g,'');
  const body=[];for(const f of core)body.push(await wrap(f));
  files['pool24z.js']=`/* ${GAME.title} ${GAME.version} ${GAME.stage}, build ${GAME.build}. Made from games/pool24z/src by build.cjs: change the files there. */\n(()=>{'use strict';\nconst BUILD='${stamp}';\n${BASE}${body.join('')}${test?`globalThis.INSIDE={get:$};\n`:''}const app=$('main.js').begin();${test?'globalThis.INSIDE.app=app;':''}\n})();\n`;
  for(const p of PARTS()){const list=order(p,new Set(core)),b=[];for(const f of list)b.push(await wrap(f));files['parts/'+path.posix.basename(p)]=`POOL24Z.add('${p.replace(/\.js$/,'')}',(def,$)=>{'use strict';\n${b.join('')}});\n`}
  // The font travels inside of the style sheet, because browsers block font files when the page was opened with a double click.
  files['pool24z.css']=['style.css','chaos.css'].filter(f=>fs.existsSync(path.join(SRC,f))).map(read).join('\n').replace('url(pool24z.ttf)',`url(data:font/ttf;base64,${fs.readFileSync(path.join(SRC,'pool24z.ttf')).toString('base64')})`);files['icon.svg']=favicon()+'\n';
  files['index.html']=fs.readFileSync(path.join(HERE,'index.html'),'utf8');
  if(write)for(const f in files){const to=path.join(out,f);if(f==='index.html'&&path.resolve(out)===HERE)continue;fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,files[f])}
  return files;
}
module.exports={build};
if(require.main===module)build().then(f=>{for(const k in f)console.log(String(Math.round(Buffer.byteLength(f[k])/1024)).padStart(6)+' KB  '+k)}).catch(e=>{console.error(e);process.exitCode=1});
