'use strict';
// Puts the whole site back together: index.html, admin.html and the server function backend/berbs-api/index.ts.
//   node tools/build.cjs            writes all three
//   node tools/build.cjs --check    only says whether they match the sources
// Needs nothing but Node 18 or newer. No packages, no network.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const root=path.join(__dirname,'..');
const file=(...p)=>path.join(root,...p);
const text=(...p)=>fs.readFileSync(file(...p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
const base64=(...p)=>fs.readFileSync(file(...p)).toString('base64');
const sha=buf=>crypto.createHash('sha256').update(buf).digest('hex');

const STYLES=['src/styles/tokens.css','src/styles/base.css','games/mini/frame.css','games/mini/arcade.css','games/mini/kit.css','games/mini/boards.css','games/table-tennis/table-tennis.css','games/username/username.css','src/styles/news.css','src/styles/shell.css','src/styles/cards.css','src/styles/pages.css','src/styles/account.css','src/styles/boot.css'];
// The order matters. store.js finishes a swap that was cut off, so it comes before anything reads a save.
const SCRIPTS=['logic','src/shared/rules.js','src/shared/page.js','core','src/shared/dialog.js','store','catalog','cards','tabs','api','cloud','account','games/shared/people.js',...['engine','view','game'].map(f=>'games/table-tennis/'+f+'.js'),'games/username/names.js','games/username/game.js',...['kit','snake','dash','pig','stack','blitz','patrol','lander','brain','chess-rules','chess-brain','chess','four','memory'].map(f=>'games/mini/'+f+'.js'),'play','look','news','shell','saves','pages-games','pages-info','pages-account','main','boot'];
// The admin dashboard is a page of its own, made from the same shared parts.
const ADMIN_STYLES=['tokens','base','news','shell','cards','pages','account'].map(f=>'src/styles/'+f+'.css').concat('src/admin/admin.css');
const ADMIN_SCRIPTS=['logic','src/shared/rules.js','src/shared/page.js','src/shared/dialog.js','src/admin/core.js','api',...['keyfile','door','announcements','games','changelog','feedback','website','keys','main'].map(f=>'src/admin/'+f+'.js')];
const POSTERS=['lander','blitz','memory','patrol','four','stack','chess','snake','dash','pig'];
// Photos and painted art, added after the script so the menu can show before they arrive.
const ART=[['sky','sky.webp'],['pig','pig.webp'],['stickers','stickers.webp'],['eye-star','eye-star.jpg'],['grapes','grapes.jpg'],['shush','shush.webp']];
const MIME={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
// Never edited, only packed. The page keeps them exactly as they are. pool24z is not packed: it stays in its folder.
const PAYLOADS=[['wheelieData','games/sf-wheelie-life/game.html'],['driftData','games/drift-rng/game.html']];

const stop=message=>{throw new Error(message)};
const json=(...p)=>{try{return JSON.parse(text(...p))}catch(e){stop(p.join('/')+' is not valid JSON: '+e.message)}};
// JSON inside a script tag must not contain a "<" that could end the tag.
const inline=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const tight=svg=>svg.replace(/<!--[\s\S]*?-->/g,'').replace(/>\s+</g,'><').trim();
// A plain replacement: no special meaning for $ signs, and a missing or doubled marker is an error.
function put(page,marker,value){
  const n=page.split(marker).length-1;
  if(n<1)stop('Marker '+marker+' is missing');
  return page.split(marker).join(value);
}

function checkGames(data){
  const STATUS=['playable','beta','soon','maintenance','break'],ids=new Set(),routes=new Set();
  const cats=new Set(data.categories.map(c=>c.id));
  for(const g of data.games){
    const at='games.json, '+(g.id||g.title||'a game')+': ';
    if(!/^[a-z][a-z0-9-]*$/.test(g.id||''))stop(at+'bad id');
    if(ids.has(g.id))stop(at+'id used twice');ids.add(g.id);
    if(!g.title||!g.blurb||!g.cover||!g.accent)stop(at+'title, blurb, cover and accent are all needed');
    if(!STATUS.includes(g.status))stop(at+'unknown status '+g.status);
    if(!['main','mini','lab'].includes(g.shelf))stop(at+'unknown shelf '+g.shelf);
    for(const c of g.categories||[])if(!cats.has(c))stop(at+'unknown category '+c);
    if(g.launch){
      if(!/^[a-z][a-z0-9-]*$/.test(g.launch.route||''))stop(at+'bad route');
      if(routes.has(g.launch.route))stop(at+'route used twice');routes.add(g.launch.route);
      if(!g.version||!g.build)stop(at+'a game you can start needs a version and a build number');
      for(const k of ['released','updated'])if(!/^\d{4}-\d{2}-\d{2}$/.test(g[k]||''))stop(at+k+' must look like 2026-12-27');
      if(!['frame','page','arcade'].includes(g.launch.type))stop(at+'unknown way to start: '+g.launch.type);
      if(g.launch.type==='frame'&&!PAYLOADS.some(p=>p[0]===g.launch.payload))stop(at+'unknown payload');
      if(g.launch.type==='page'&&(!/^games\/[a-z0-9-]+\/[a-z0-9-]+\.html$/.test(g.launch.page||'')||!fs.existsSync(file(g.launch.page))))stop(at+'"page" must be a page in the folder games, like games/pool24z/index.html');
    }else if(['playable','beta','break'].includes(g.status))stop(at+'says it can be played but has nothing to start');
  }
}

// ---- the server function: everything in one file, because Supabase's editor takes one file by copy and paste
const API_PARTS=['base','players','saves','public','admin','serve'];
function buildApi(){
  const part=p=>'// ======== '+p+'\n'+text(p).trimEnd();
  const code=[
    "// @ts-nocheck\n// The server function of Berb's Games, for Supabase Edge Functions. It is put together by node tools/build.cjs,\n// so change the files named below and not this one. How to put it online: docs/ACCOUNTS-SETUP.md",
    part('src/js/logic.js'),part('src/shared/rules.js'),
    'function createApi(options){',...API_PARTS.map(p=>part('backend/src/'+p+'.js')),'}',
    "if(typeof Deno!=='undefined'&&Deno.serve)Deno.serve(createApi({env:name=>Deno.env.get(name)}));"
  ].join('\n\n')+'\n';
  try{new Function(code)}catch(e){stop('The server function does not parse: '+e.message)}
  // Opening its address shows this, so it is easy to see whether Supabase runs the newest version.
  return put(code,'%%CODE%%',sha(code).slice(0,12));
}

// Where the accounts live. Both values are public by design; the secret key must never be in here.
function checkBackend(b){
  if(!b||typeof b.url!=='string'||typeof b.key!=='string')stop('backend.json needs "url" and "key"');
  if(/secret|service/i.test(b.key))stop('backend.json has the SECRET key in it. Take it out right now and make a new one in Supabase. Only the publishable key belongs here');
  if(!b.url&&!b.key)return {url:'',key:''};
  if(!b.test&&!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(b.url))stop('backend.json: "url" must look like https://abcdefgh.supabase.co');
  if(!/^sb_publishable_[\w-]{10,}$/.test(b.key))stop('backend.json: "key" must be the publishable key (sb_publishable_...)');
  return b.test?{url:b.url,key:b.key,test:true}:{url:b.url,key:b.key};
}
// The tests and the preview pass their own server with test:true, and the page then says so in plain sight. The file for
// the real website can never do that.
function backendOf(options){
  if(options.backend)return checkBackend(options.backend);
  const b=json('src/data/backend.json');if(b.test)stop('backend.json must not have "test" in it');
  return checkBackend(b);
}

// All sources of a page as one text each. The values come from src/data and content.
const font=f=>'data:font/ttf;base64,'+base64('src/art/'+f+'.ttf');
const styles=files=>put(put(files.map(f=>text(f)).join('\n'),'%%FONT%%',font('berb-pixel')),'%%SMALL%%',font('berb-pixel-small'));
function scripts(files,values){
  let js=files.map(f=>{const p=f.includes('/')?f:'src/js/'+f+'.js';return '// ======== '+p+'\n'+text(p).trimEnd()}).join('\n\n');
  for(const [name,value] of Object.entries(values))js=put(js,'%%'+name+'%%',inline(value));
  if(/<\/script|<!--/i.test(js))stop('The scripts contain text that would end the script tag early');
  try{new Function(js)}catch(e){stop('The scripts do not parse: '+e.message)}
  return js;
}
const favicon=()=>'data:image/svg+xml;base64,'+base64('src/art/favicon.svg');
function whole(page){const left=page.match(/%%[A-Z]+%%/);if(left)stop('Marker '+left[0]+' was not filled in');return page}

function build(options={}){
  const games=json('src/data/games.json'),updates=json('src/data/updates.json'),content=json('content/announcements.json');
  checkGames(games);
  const css=styles(STYLES);

  // The drift cover uses named gradients. They move to one shared place, because the cover is drawn several times.
  let shared='';
  const withoutDefs=svg=>svg.replace(/<defs>([\s\S]*?)<\/defs>/,(all,inside)=>{shared+=inside;return ''});
  const drawings={
    duck:tight(text('src/art/duck.svg')),crown:tight(text('src/art/crown.svg')),horns:tight(text('src/art/horns.svg')),
    sky:tight(withoutDefs(text('src/art/sakura-sky.svg'))),car:tight(withoutDefs(text('src/art/drift-car.svg'))),
    posters:{...Object.fromEntries(POSTERS.map(p=>[p,tight(text('games/mini/posters/'+p+'.svg'))])),tennis:tight(text('games/table-tennis/cover.svg')),pool24z:tight(text('games/pool24z/cover.svg'))}
  };
  const icons=tight(text('src/art/icons.svg'))+tight(text('src/art/icons-launcher.svg'))+'<svg class="defs" aria-hidden="true"><defs>'+tight(shared)+'</defs></svg>';

  const js=scripts(SCRIPTS,{DRAWINGS:drawings,GAMES:games,UPDATES:updates,CONTENT:content,BACKEND:backendOf(options)});

  const art=ART.map(([name,f])=>'<script type="text/plain" id="art-'+name+'" data-mime="'+MIME[path.extname(f)]+'">'+base64('src/art/'+f)+'</script><script>window.berbArt&&berbArt("'+name+'")</script>').join('\n');
  const payloads=PAYLOADS.map(([id,f])=>'<script id="'+id+'" type="application/octet-stream">'+base64(f)+'</script>').join('\n');

  let page=text('src/index.template.html');
  page=put(page,'%%FAVICON%%',favicon());
  page=put(page,'%%CSS%%',css.trimEnd());
  page=put(page,'%%ICONS%%',icons);
  page=put(page,'%%DUCK%%',drawings.duck);
  page=put(page,'%%ARROW%%',tight(text('src/art/arrow.svg')));
  page=put(page,'%%JS%%',js);
  page=put(page,'%%ART%%',art);
  return whole(put(page,'%%PAYLOADS%%',payloads));
}

// The dashboard may run only the scripts and styles that are in it right now: the browser compares their fingerprints.
// Anything that sneaks in later, for example inside a feedback message, does nothing.
function buildAdmin(options={}){
  const backend=backendOf(options),mark=s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'";
  const css=styles(ADMIN_STYLES).trimEnd(),head='\n'+text('src/admin/head.js'),games=json('src/data/games.json');
  // The dashboard needs the names and states of the games, not their texts and search words.
  const short={games:games.games.map(g=>({id:g.id,title:g.title,...(g.exact?{exact:true}:{}),status:g.status,shelf:g.shelf,...(g.launch?{launch:{route:g.launch.route}}:{})}))};
  const js="\n(() => {\n'use strict';\n"+scripts(ADMIN_SCRIPTS,{GAMES:short,UPDATES:json('src/data/updates.json'),CONTENT:json('content/announcements.json'),BACKEND:backend})+'\n})();\n';
  const policy=["default-src 'none'",'script-src '+mark(head)+' '+mark(js),'style-src '+mark(css),"img-src data:","font-src data:","connect-src 'self'"+(backend.url?' '+backend.url:''),"base-uri 'none'","form-action 'none'"].join('; ');
  let page=text('src/admin/template.html');
  for(const [name,value] of Object.entries({POLICY:policy,FAVICON:favicon(),HEAD:head,CSS:css,ICONS:tight(text('src/art/icons.svg'))+tight(text('src/art/icons-launcher.svg')),DUCK:tight(text('src/art/duck.svg')),JS:js}))page=put(page,'%%'+name+'%%',value);
  return whole(page);
}

const OUTPUT=[['index.html',()=>build()],['admin.html',()=>buildAdmin()],['backend/berbs-api/index.ts',buildApi]];
module.exports={build,buildAdmin,buildApi,OUTPUT,SCRIPTS,sha,PAYLOADS,root};
if(require.main===module){
  try{
    const made=OUTPUT.map(([name,make])=>[name,make()]);
    for(const [name,page] of made){
      if(process.argv.includes('--check')){
        const same=fs.existsSync(file(name))&&fs.readFileSync(file(name),'utf8')===page;
        console.log(name+(same?' matches the sources.':' is out of date. Run: node tools/build.cjs'));
        if(!same)process.exitCode=1;
      }else{
        fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),page);
        console.log(name+' written, '+(Buffer.byteLength(page)/1024).toFixed(0)+' KB');
      }
    }
    if(!process.argv.includes('--check'))for(const [id,f] of PAYLOADS)console.log('  '+id+' '+sha(fs.readFileSync(file(f))).slice(0,16)+'  '+f);
  }catch(e){console.error('Build stopped. '+e.message);process.exitCode=1}
}
