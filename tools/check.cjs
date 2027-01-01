'use strict';
// Quick checks without a browser: node tools/check.cjs
// Run this before every upload. The browser tests are in tests/ and are started with node tests/run.cjs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process'),crypto=require('node:crypto');
const {build,buildAdmin,OUTPUT,sha,PAYLOADS,root}=require('./build.cjs');

const text=(...p)=>fs.readFileSync(path.join(root,...p),'utf8').replace(/\r\n?/g,'\n');
const data=(...p)=>JSON.parse(text(...p));
const {Logic,Rules}=new Function(text('src/js/logic.js')+'\n'+text('src/shared/rules.js')+'\nreturn {Logic,Rules}')();
const page=text('index.html'),desk=text('admin.html'),games=data('src/data/games.json').games,updates=data('src/data/updates.json'),content=data('content/announcements.json');

let bad=0;
function check(label,fn){
  try{fn();console.log('PASS  '+label)}
  catch(e){bad++;console.log('FAIL  '+label+'\n      '+String(e.message).split('\n').slice(0,6).join('\n      '))}
}
const at=s=>new Date(s).getTime(),HOUR=36e5,DAY=864e5;

// ---- the page
for(const [name,make] of OUTPUT)check(name+' was built from these sources',()=>assert.ok(make()===text(name),'Run: node tools/build.cjs'));

// These two games are packed exactly as they are. If a new version of a game is meant to go in, update its line here.
const GAME_FILES={wheelieData:'c29ff6d53481e24eb7049502961316b139cbebecb3003efce11f97f826797e2a',driftData:'59327077c79f466baa68a6bf1ae9553b3a8110c726e743e3b8f0caa30669d6d3'};
check('SF Wheelie Life and Drift RNG are byte for byte the versions we expect',()=>{
  for(const [id,file] of PAYLOADS){
    assert.equal(sha(fs.readFileSync(path.join(root,file))),GAME_FILES[id],file);
    const inside=new RegExp('id="'+id+'"[^>]*>([^<]+)</script>').exec(page);
    assert.ok(inside,id+' is missing from index.html');
    assert.equal(sha(Buffer.from(inside[1],'base64')),GAME_FILES[id],id+' inside index.html');
  }
});
check('every save key the games use is still the same, and is part of the backup',()=>{
  const uses={'games/sf-wheelie-life/game.html':['sfwl.save.2','sfwl.ranks','sfwl.vault.'],'games/drift-rng/game.html':['portAzure.save.v3'],'games/pool24z/src/save.js':["'pool24z.save.1'","KEY+'.backup'"],'games/mini/memory.js':['fewestTurns.memory'],'games/mini/kit.js':["'best.'+key"],'games/username/game.js':['nameCollection','equippedName'],'src/js/core.js':['berbs.games.']};
  for(const [file,keys] of Object.entries(uses))for(const k of keys)assert.ok(text(file).includes(k),file+' no longer mentions '+k);
  for(const k of ['sfwl.save.2','sfwl.ranks','sfwl.bump.v1','sfwl.vault.rider','wheelie-rush.bay.v1','portAzure.save.v3','portAzure.save.v3.backup','pool24z.save.1','pool24z.save.1.backup','berbs.games.best.snake','berbs.games.nameCollection'])assert.ok(Logic.ownsKey(k),k+' is not in the backup');
  for(const k of ['sfwl.other','someone.else','berbs.games.','',null,'berbs.wire'])assert.ok(!Logic.ownsKey(k),k+' should not be in the backup');
});
check('both pages load nothing from other websites',()=>{for(const html of [page,desk]){
  const shell=html.replace(/<script (?:type="text\/plain"|id="\w+" type="application\/octet-stream")[^>]*>[^<]*<\/script>/g,'');
  const found=shell.match(/(?:src|href|action)\s*=\s*["']?(?:https?:)?\/\/[^\s"'>]+|url\(\s*["']?(?:https?:)?\/\/[^)]+|@import[^;]+/gi)||[];
  assert.deepEqual(found.filter(x=>!x.includes('www.w3.org')),[]);
}});
check('every icon that is used exists, and no id is used twice',()=>{for(const [name,html] of [['index.html',page],['admin.html',desk]]){
  const ids=[...html.matchAll(/<(?:symbol|g|path|linearGradient|radialGradient|clipPath|filter|div|section|button|dialog|main|nav|a|header|p|h2|input|form|script)\b[^>]*?\sid="([\w-]+)"/g)].map(m=>m[1]),have=new Set(ids);
  const spark=i=>i==='spark'?'spark':'i-'+i;
  const wanted=new Set([...[...html.matchAll(/<use href="#([\w-]+)"/g)].map(m=>m[1]),...[...html.matchAll(/\bicon\('([\w-]+)'/g)].map(m=>m[1]),...[...html.matchAll(/'(i-[a-z][a-z0-9-]*)'/g)].map(m=>m[1]),...Rules.NEWS_ICONS.map(spark),...games.flatMap(g=>[g.icon,g.doodle]).filter(Boolean),...Object.values(Logic.NEWS).map(n=>spark(n.icon)),...content.announcements.filter(n=>n.icon).map(n=>spark(n.icon))]);
  assert.deepEqual([...wanted].filter(id=>id!=='i-'&&!have.has(id)),[],'missing icons in '+name);
  const before=html.slice(0,html.indexOf("'use strict';")).matchAll(/\sid="([\w-]+)"/g),seen=new Set(),twice=[];
  for(const m of before){if(seen.has(m[1]))twice.push(m[1]);seen.add(m[1])}
  assert.deepEqual(twice,[],'ids used twice in '+name);
}});
// The browser compares the fingerprints in the policy with what is really in the page. One wrong letter and nothing runs.
check('the dashboard runs only its own scripts and styles, and talks only to the website and the account server',()=>{
  const parts=html=>Object.fromEntries(/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1].split('; ').map(p=>[p.split(' ')[0],p.split(' ').slice(1)]));
  const print=s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'",inside=(html,tag)=>[...html.matchAll(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>','g'))].map(m=>print(m[1])).sort();
  const url='https://abcdefgh.supabase.co',key='sb_publishable_'+'x'.repeat(20),on=buildAdmin({backend:{url,key}}),off=buildAdmin({backend:{url:'',key:''}});
  for(const [html,where] of [[off,["'self'"]],[on,["'self'",url]]]){
    const p=parts(html);assert.deepEqual([p['default-src'],p['connect-src'],p['base-uri'],p['form-action']],[["'none'"],where,["'none'"],["'none'"]]);
    assert.deepEqual(p['script-src'].slice().sort(),inside(html,'script'));assert.deepEqual(p['style-src'].slice().sort(),inside(html,'style'));assert.equal(inside(html,'script').length,2);
    assert.ok(!/unsafe|\*|https?:(?!\/\/abcdefgh)/.test(JSON.stringify(p)),'the policy is too wide');
  }
  assert.deepEqual(desk.match(/\sstyle=["']|\son[a-z]+=["']|javascript:/g)||[],[],'the policy blocks styles and scripts inside a tag');
  assert.throws(()=>buildAdmin({backend:{url,key:'sb_secret_'+'x'.repeat(20)}}),/SECRET/);assert.ok(!/BACKEND=\{[^}]*"test"/.test(on+desk));
});

// ---- what the brief asks for, word for word
check('the SF Wheelie Life sign has the exact words',()=>assert.equal(games.find(g=>g.id==='wheelie').notice,'SF WHEELIE LIFE — DEVELOPMENT BREAK. Still playable! New updates resume in January 2027.'));
check('the menu has all ten pages',()=>{
  const labels=[...text('src/js/shell.js').matchAll(/\{id:'[\w-]+',label:(?:'([^']+)'|"([^"]+)")/g)].map(m=>m[1]||m[2]);
  assert.deepEqual(labels,['Home','All Games','Mini Games','Recently Played','Favorites',"What's New",'Berb OS','Profile','Settings',"About Berb's Games"]);
});
check('there are five statuses, and only games that can start get a Play button',()=>{
  assert.deepEqual(Object.values(Logic.STATUS).map(s=>s.label).sort(),['Beta','Coming soon','Development break','Maintenance','Playable']);
  for(const g of games)assert.equal(Logic.canPlay(g),!!g.launch,g.id);
  for(const status of ['soon','maintenance'])assert.ok(!Logic.canPlay({launch:{route:'x'},status}),status);
  const starters=/const arcadeGames=\{([^}]+)\}/.exec(text('src/js/play.js'))[1];
  for(const g of games.filter(g=>g.launch&&g.launch.type==='arcade'))assert.ok(new RegExp('\\b'+g.id+':').test(starters),g.id+' has nothing that starts it');
});
check('the old links to every game still work',()=>{
  const routes=games.filter(g=>g.launch).map(g=>g.launch.route);
  for(const r of ['wheelie-life','drift-rng','pool24z','table-tennis','username','lander','blitz','memory','patrol','four','stack','chess','snake','dash','pig'])assert.ok(routes.includes(r),'#'+r);
});
// pool24z is a page of its own: games/pool24z/src/data.js and src/main.js.
check('a game with a page of its own agrees with its card, says hello and takes its turn',()=>{
  const own=games.filter(g=>g.launch&&g.launch.type==='page');assert.ok(own.length);
  for(const g of own){
    const dir=path.posix.dirname(g.launch.page),game=/export const GAME=\{[^}]+\}/.exec(text(dir,'src/data.js'))[0],script=text(dir,g.id+'.js');
    for(const part of ["title:'"+g.title+"'","version:'"+g.version+"'","stage:'"+g.status+"'","build:'"+g.build+"'"])assert.ok(game.includes(part),dir+'/src/data.js does not say '+part);
    for(const part of ["berb:'hello'","'berbs.games.play."+g.id+"'"])assert.ok(script.includes(part),dir+'/'+g.id+'.js does not contain '+part);
  }
});
check('versions, builds and dates in the changelog agree with the games',()=>{
  const l=updates.launcher,first=updates.updates.find(u=>u.game==='launcher'),days=updates.updates.map(u=>Logic.day(u.date));
  assert.deepEqual(days,[...days].sort((a,b)=>b-a),'the newest one has to be on top');assert.equal(first.build,l.build);assert.equal(first.version,l.version+' '+l.channel);
  const ids=new Set();
  for(const u of updates.updates){
    assert.ok(!ids.has(u.id),u.id+' is used twice');ids.add(u.id);
    assert.ok(Number.isFinite(Logic.day(u.date)),u.id+' has no proper date');
    for(const part of ['added','changed','fixed','known'])assert.ok(Array.isArray(u[part]),u.id+' needs a list called '+part);
    const g=games.find(g=>g.id===u.game);assert.ok(g||Object.keys(Logic.ABOUT).includes(u.game),u.id+' is about an unknown game');
  }
  // The newest entry about a game says the same as its card.
  assert.ok(updates.updates.some(u=>u.game==='wheelie'));
  for(const g of games){const u=updates.updates.find(u=>u.game===g.id);if(u)assert.deepEqual([u.version,u.build,u.date],[g.version,g.build,g.updated],g.id)}
});

// ---- announcements
check('content/announcements.json is correct',()=>{
  const ids=new Set();
  for(const n of content.announcements){
    assert.ok(Logic.validNews(n),'not valid: '+JSON.stringify(n).slice(0,120));
    assert.ok(!ids.has(n.id),n.id+' is used twice');ids.add(n.id);
    if(n.publishAt&&n.expiresAt)assert.ok(at(n.expiresAt)>at(n.publishAt),n.id+' ends before it starts');
    if(n.link)assert.ok(Logic.safeLink(n.link.to)&&n.link.label,n.id+' has a link that is not allowed');
  }
  for(const [id,status] of Object.entries(content.gameStatus||{})){assert.ok(games.some(g=>g.id===id),'gameStatus: no game called '+id);assert.ok(Logic.STATUS[status],'gameStatus: no status called '+status)}
});
check('announcements: schedule, expiry, order and hiding',()=>{
  const now=at('2027-01-10T12:00:00Z'),n=(id,type,from,to,more={})=>({id,type,message:'m',publishAt:from===null?null:new Date(now+from).toISOString(),expiresAt:to===null?null:new Date(now+to).toISOString(),...more});
  const list=[n('news','news',-HOUR,HOUR),n('event','event',-HOUR,HOUR),n('release','release',-HOUR,HOUR),n('update','update',-HOUR,HOUR),n('urgent','urgent',-HOUR,HOUR),n('newer','news',-HOUR/2,HOUR),n('later','urgent',HOUR,2*HOUR),n('over','urgent',-2*HOUR,-HOUR),n('always','news',null,null),{id:'broken',type:'nope',message:'m'},{id:'empty',type:'news',message:' '}];
  assert.deepEqual(Logic.liveNews(list,now).map(x=>x.id),['urgent','update','release','event','newer','news','always']);
  assert.deepEqual(Logic.pastNews(list,now).map(x=>x.id),['over']);
  assert.deepEqual(Logic.liveNews([n('a','news',-HOUR,HOUR),n('b','news',-HOUR,HOUR,{dismissible:false})],now,['a','b']).map(x=>x.id),['b']);
  assert.equal(Logic.newsState(n('x','news',0,HOUR),now),'live');assert.equal(Logic.newsState(n('x','news',-HOUR,0),now),'expired');
});
check('a broken or older announcements file never replaces the built-in one',()=>{
  const mine={updated:'2027-01-02T00:00:00Z',announcements:[{id:'a',type:'news',message:'m'}],gameStatus:{}};
  for(const wrong of [null,'x',{},{announcements:'x'},{updated:'2026-01-01T00:00:00Z',announcements:[]}])assert.equal(Logic.newerContent(mine,wrong),mine);
  const next=Logic.newerContent(mine,{updated:'2027-01-03T00:00:00Z',announcements:[{id:'b',type:'event',message:'m'},{id:'!',type:'event',message:'m'}],gameStatus:{drift:'maintenance'}});
  assert.deepEqual([next.announcements.map(x=>x.id),next.gameStatus],[['b'],{drift:'maintenance'}]);
  assert.deepEqual(Logic.newerContent(mine,{announcements:[]}).announcements,[],'a file without a date is taken');
});
check('a status switch cannot make an unfinished game look playable',()=>{
  const now=id=>Logic.applyStatus(games,{evil:'playable',skate:'beta',drift:'maintenance',snake:'nonsense',toString:'beta'}).find(g=>g.id===id);
  assert.equal(now('evil').status,'soon');assert.equal(now('skate').status,'soon');assert.equal(now('drift').status,'maintenance');assert.equal(now('snake').status,games.find(g=>g.id==='snake').status);
  assert.ok(!Logic.canPlay(now('drift'))&&!Logic.canPlay(now('evil')));
});
check('the dashboard can close a game or repair it, but not invent one',()=>{
  const now=(id,rows,file)=>Logic.mixGames(games,file,rows).find(g=>g.id===id);
  const shut=now('drift',[{game:'drift',status:'',access:'closed',note:'Later'}]);assert.ok(!Logic.canPlay(shut));assert.deepEqual([shut.status,shut.note],[games.find(g=>g.id==='drift').status,'Later']);
  assert.equal(now('drift',[{game:'drift',status:'beta'}],{drift:'maintenance'}).status,'beta','the dashboard wins over the file');assert.equal(now('drift',[],{drift:'maintenance'}).status,'maintenance');
  assert.ok(!Logic.canPlay(now('evil',[{game:'evil',status:'playable',access:'everyone'}])));assert.equal(now('snake',[{game:'snake',access:'accounts'}]).access,'accounts');
  for(const odd of [null,'x',[null,{game:5},{game:'drift',status:'nope',access:'nope',note:7}]])assert.deepEqual(Logic.mixGames(games,null,odd),games);
});
check('changelog entries from the dashboard are sorted in, nonsense is left out',()=>{
  const own=updates.updates,ids=new Set(games.map(g=>g.id)),mix=more=>Logic.mixUpdates(own,more,ids),good={id:'x',game:'drift',title:'New',date:'2099-01-01',added:['one',5]};
  assert.deepEqual(mix([good])[0],{id:'x',game:'drift',title:'New',version:'',build:'',date:'2099-01-01',added:['one'],changed:[],fixed:[],known:[]});assert.equal(mix([{...good,id:own[0].id}]).length,own.length,'the same id replaces');assert.equal(mix([{...good,date:'2000-01-01'}]).pop().id,'x');
  for(const odd of [null,'x',[null,{...good,game:'nope'},{...good,title:''},{...good,date:'soon'},{...good,id:5}]])assert.deepEqual(mix(odd),own);
});
check('links in announcements can only go to safe places',()=>{
  for(const ok of ['#/whats-new/launcher','#/home','https://example.com/a?b=c'])assert.ok(Logic.safeLink(ok),ok);
  for(const no of ['javascript:alert(1)','data:text/html,x','http://example.com','//example.com',' https://example.com','https://a b','https://a"onclick=','',null,{}])assert.ok(!Logic.safeLink(no),String(no));
});

// ---- small decisions
check('NEW and UPDATED badges',()=>{
  const g={id:'x',launch:{route:'x'},status:'playable',released:'2026-12-20',updated:'2026-12-22'},now=at('2026-12-27T12:00:00');
  assert.equal(Logic.badge(g,0,now),'Updated');assert.equal(Logic.badge(g,at('2026-12-21T00:00:00'),now),'Updated');assert.equal(Logic.badge(g,at('2026-12-23T00:00:00'),now),'');
  assert.equal(Logic.badge(g,0,now+60*DAY),'');assert.equal(Logic.badge({...g,status:'maintenance'},0,now),'');
  const fresh={...g,updated:g.released,fresh:true};assert.equal(Logic.badge(fresh,0,now),'New');assert.equal(Logic.badge(fresh,now-1,now),'');assert.equal(Logic.badge(fresh,0,now+60*DAY),'');
});
check('search and categories',()=>{
  const ids=(q,c)=>Logic.search(games,q,c).map(g=>g.id);
  assert.equal(ids('wheel')[0],'wheelie');assert.equal(ids('PIG')[0],'pig');assert.deepEqual(ids('chess'),['chess','chess3d']);assert.deepEqual(ids('zzz'),[]);
  assert.equal(ids('').length,games.length);assert.deepEqual(ids('drift car'),['drift']);assert.ok(ids('burger').includes('restaurant'));
  assert.ok(ids('','soon').every(id=>!games.find(g=>g.id===id).launch));assert.ok(ids('','ready').every(id=>games.find(g=>g.id===id).launch));
});
check('mini game of the day: one per date, and every game gets its turn',()=>{
  const list=games.filter(g=>g.shelf==='mini'),day=n=>Logic.dailyPick(list,new Date(2026,11,20+n,n%24));
  assert.equal(day(3).id,Logic.dailyPick(list,new Date(2026,11,23,23,59)).id);assert.equal(new Set(list.map((_,i)=>day(i).id)).size,list.length);assert.equal(Logic.dailyPick([],new Date()),null);
});
check('Recently Played',()=>{
  let r=[];for(const id of ['a','b','a'])r=Logic.addRecent(r,id,r.length+1);
  assert.deepEqual(r.map(x=>[x.id,x.n]),[['a',2],['b',1]]);
  assert.deepEqual(Logic.cleanRecent([{id:'a',at:1},{id:'a',at:2},{id:'gone',at:3},null,{id:'b',at:'x'}],new Set(['a','b'])).map(x=>x.at),[1]);
  let many=[];for(let i=0;i<60;i++)many=Logic.addRecent(many,'g'+i,i);assert.equal(many.length,40);
  const now=at('2027-01-10T12:00:00Z');assert.deepEqual([5e3,6e4,2*HOUR,DAY,3*DAY,70*DAY,800*DAY].map(d=>Logic.ago(now-d,now)),['just now','1 minute ago','2 hours ago','yesterday','3 days ago','2 months ago','2 years ago']);
});
check('save backups: only our keys, only undamaged ones',()=>{
  const file=(items,more)=>JSON.stringify({app:'berbs-games',kind:'save-backup',version:1,createdAt:'2026-12-27T00:00:00Z',items,...more});
  assert.deepEqual(Logic.readBackup(file({'sfwl.save.2':'{"a":1}','evil.key':'1','berbs.games.best.snake':'5'})).items,{'sfwl.save.2':'{"a":1}','berbs.games.best.snake':'5'});
  for(const [f,say] of [['nope',/isn't/],['{}',/isn't/],[file({},{version:2}),/newer/],[file({'sfwl.save.2':'{oops'}),/damaged/],[file({'evil.key':'1'}),/no saves/],[file([]),/isn't/]])assert.throws(()=>Logic.readBackup(f),say);
});

check('the file from "Download everything" can be loaded like a backup',()=>{
  const file=saves=>JSON.stringify({app:'berbs-games',kind:'account-data',version:1,createdAt:'2026-12-27T00:00:00Z',player:{username:'x'},saves});
  assert.deepEqual(Logic.readBackup(file([{slot:'drift',items:{'portAzure.save.v3':'{"a":1}'}},{slot:'minis',items:{'berbs.games.best.pig':'5','berbs.account.session':'"x"'}},null,{slot:'x',items:[]}])).items,{'portAzure.save.v3':'{"a":1}','berbs.games.best.pig':'5'});
  assert.throws(()=>Logic.readBackup(file([])),/no saves/);
});

// ---- nothing private in a public project
check('the address of the account server is all the website knows, and the secret key can never get in',()=>{
  const b=data('src/data/backend.json');assert.deepEqual(Object.keys(b).sort(),['key','url']);assert.ok(!!b.url===!!b.key,'one of the two is missing');
  const with_=(url,key,more)=>()=>build({backend:{url,key,...more}}),url='https://abcdefgh.supabase.co',key='sb_publishable_'+'x'.repeat(20);
  assert.throws(with_(url,'sb_secret_'+'x'.repeat(20)),/SECRET/);for(const [u,k] of [['http://abcdefgh.supabase.co',key],['https://evil.example',key],[url,''],['',key],[url,'eyJ'+'x'.repeat(40)]])assert.throws(with_(u,k),/backend.json/,u+' '+k);
  const page=with_(url,key)();assert.ok(page.includes('const BACKEND={"url":"'+url+'","key":"'+key+'"};'));assert.ok(!page.includes('"test":true}'));
});
check('no passwords, private keys or access tokens in any file',()=>{
  const signs=[/-----BEGIN [A-Z ]*PRIVATE KEY-----/,/\bgh[pousr]_[A-Za-z0-9]{30,}/,/\bgithub_pat_[A-Za-z0-9_]{20,}/,/\bAIza[0-9A-Za-z_-]{35}/,/\bsk[-_](?:live|ant|proj)[-_][A-Za-z0-9_-]{16,}/,/\bAKIA[0-9A-Z]{16}\b/,/\bxox[abprs]-[A-Za-z0-9-]{10,}/,/\beyJ[A-Za-z0-9_-]{16,}\.eyJ[A-Za-z0-9_-]{16,}\./,/(?:client_secret|service_role|api_secret|admin_pin)["']?\s*[:=]\s*["'][^"']{6,}/i,/\bsb_secret_[A-Za-z0-9_-]{16,}/,/"kind"\s*:\s*"admin-key"/,/"d"\s*:\s*"[A-Za-z0-9_-]{40,}"/];
  const found=[];
  (function walk(dir){
    for(const f of fs.readdirSync(dir,{withFileTypes:true})){   // the key file of the dashboard counts as well
      const full=path.join(dir,f.name),name=path.relative(root,full);
      if(f.name==='.git'||f.name==='node_modules')continue;
      if(f.isDirectory()){walk(full);continue}
      if(/^\.env|\.(?:pem|key|p12|pfx)$|^berbs-admin-|^berbs-games-(?:admin-|recovery-|code-|my-data-|saves-)/i.test(f.name))found.push(name+' should never be in this folder');
      if(/\.(?:webp|jpg|png|ttf)$/i.test(f.name)||name==='index.html')continue;
      const body=fs.readFileSync(full,'utf8');for(const s of signs)if(s.test(body))found.push(name+' matches '+s);
    }
  })(root);
  assert.deepEqual(found,[]);
});

// ---- the game's own checks
const own=spawnSync(process.execPath,[path.join(root,'sf-wheelie','check.cjs')],{encoding:'utf8'});
check('SF Wheelie Life passes its own '+(own.stdout.match(/^PASS/gm)||[]).length+' checks',()=>assert.equal(own.status,0,own.stdout+own.stderr));

// docs/PUBLISHING.md: GitHub takes 100 files at once in the browser, so the guide has six rounds.
check('every round of the upload guide has at most 100 files, and every file is in one of them',()=>{
  const all=f=>fs.statSync(path.join(root,f)).isDirectory()?fs.readdirSync(path.join(root,f)).flatMap(x=>all(f+'/'+x)):[f];
  const SECRET='games/pool24z/SOLUTIONS.md';assert.ok(text('.gitignore').split('\n').includes(SECRET),SECRET+' would be uploaded, and everybody could read the secrets');
  const inside=(dir,not=[])=>fs.readdirSync(path.join(root,dir)).filter(f=>f!=='.git'&&!not.includes(f)).flatMap(f=>all(dir?dir+'/'+f:f)),first=['src','backend','docs'];
  const rounds=[['src, backend and docs',first.flatMap(all)],['everything else in the main folder',inside('',[...first,'games'])],['games without pool24z',inside('games',['pool24z'])],['show and chaos in games/pool24z/src',['show','chaos'].flatMap(f=>all('games/pool24z/src/'+f))],['the rest of games/pool24z/src',inside('games/pool24z/src',['show','chaos'])],['the rest of games/pool24z',inside('games/pool24z',['src','SOLUTIONS.md'])]];
  for(const [name,files] of rounds)assert.ok(files.length<=100,name+': '+files.length+' files. Change the rounds here and in docs/PUBLISHING.md');
  assert.deepEqual(rounds.flatMap(r=>r[1]).sort(),inside('').filter(f=>f!==SECRET).sort());
});

// pool24z is put together by a builder of its own, and that one needs a moment.
require('../games/pool24z/build.cjs').build({write:false}).then(files=>check('games/pool24z was built from its sources',()=>{for(const f in files)assert.ok(files[f]===text('games/pool24z',f),f+' is old. Run: node games/pool24z/build.cjs')}),
  e=>check('games/pool24z can be built',()=>{throw e})).then(()=>{
  console.log(bad?'\n'+bad+' check'+(bad>1?'s':'')+' failed. Do not upload this.':'\nAll checks passed.');
  process.exitCode=bad?1:0;
});
