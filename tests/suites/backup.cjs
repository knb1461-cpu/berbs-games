'use strict';
const {launch,sleep,tidy,suite,BASE}=require('../driver.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
(async()=>{const b=await launch(),t=suite('Save backups, blocked storage');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-down-'));try{
  const p=await b.open(BASE+'?s#/settings',[1366,768]);await p.until("!document.querySelector('#boot')");await b.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});
  const all=()=>p.eval("Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))"),note=()=>p.eval("document.querySelector('#notice').hidden?'':document.querySelector('#notice').textContent");
  const give=async f=>{await p.eval("document.querySelector('#notice').hidden=true;1");const {root}=await p.send('DOM.getDocument'),{nodeId}=await p.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#backupFile'});await p.send('DOM.setFileInputFiles',{files:[f],nodeId});await p.until("document.querySelector('#ask').open||!document.querySelector('#notice').hidden")};
  const write=(n,o)=>{const f=path.join(dir,n);fs.writeFileSync(f,typeof o==='string'?o:JSON.stringify(o));return f};
  const saves={'sfwl.save.2':'{"profile":{"cash":111},"cfg":{}}','sfwl.ranks':'[]','sfwl.vault.rider':'{"salt":"a","iv":"b","value":"c"}','portAzure.save.v3':'{"money":222}','pool24z.save.1':'{"v":1,"coins":333}','berbs.games.best.snake':'33','berbs.games.nameCollection':'[{"name":"Zed","tier":"Rare"}]','berbs.games.favorites':'["drift"]'};
  let file;
  await t('with nothing saved, the download button is off',async()=>{await p.eval('localStorage.clear();1');await p.go(BASE+'?t#/settings');await sleep(200);await p.eval("for(const k of Object.keys(localStorage))localStorage.removeItem(k);location.hash='#/home';1");await sleep(100);await p.eval("location.hash='#/settings';1");await sleep(100);t.ok(await p.eval("document.querySelector('#backup').disabled"))});
  await t('download makes a file with every save and nothing else',async()=>{
    await p.eval("for(const [k,v] of Object.entries("+JSON.stringify(saves)+"))localStorage.setItem(k,v);localStorage.setItem('someone.elses','1');1");await p.go(BASE+'?u#/settings');await sleep(200);await p.click('#backup');
    for(let i=0;i<40&&!(file=fs.readdirSync(dir).find(f=>/^berbs-games-saves-\d{4}-\d\d-\d\d\.json$/.test(f)));i++)await sleep(100);t.ok(file,'no file: '+fs.readdirSync(dir));file=path.join(dir,file);await sleep(150);
    const d=JSON.parse(fs.readFileSync(file,'utf8'));for(const k of Object.keys(saves))t.same(d.items[k],saves[k],k);t.ok(!('someone.elses' in d.items),'took a key that is not ours');return Object.keys(d.items).length+' items';
  });
  await t('Cancel changes nothing',async()=>{await p.eval("localStorage.setItem('sfwl.save.2','{\"profile\":{\"cash\":5}}');localStorage.setItem('berbs.games.best.pig','9');1");const a=await all();await give(file);t.ok(await p.eval("document.querySelector('#ask').open"),'no question');await p.click('#askNo');await sleep(100);t.same(await all(),a)});
  await t('Load it replaces those saves and keeps the rest; Undo brings everything back',async()=>{
    const a=await all();await give(file);await p.click('#askYes');await p.until("/Backup loaded/.test(document.querySelector('#notice').textContent)");const now=await all();for(const k of Object.keys(saves))t.same(now[k],saves[k],k);t.same(now['berbs.games.best.pig'],'9','a record the backup does not know');
    await p.click('#undoRestore');await p.until("/earlier saves are back/.test(document.querySelector('#notice').textContent)");const back=await all();for(const k of new Set([...Object.keys(a),...Object.keys(back)]))if(!/seenUpdate/.test(k))t.same(back[k],a[k],k);
  });
  await t('wrong, damaged and foreign files are refused and change nothing',async()=>{
    const a=await all(),head={app:'berbs-games',kind:'save-backup',version:1,createdAt:'2026-12-27T00:00:00Z'};
    for(const [n,o,say] of [['a.json','hello','isn'],['b.json',{app:'other'},'isn'],['c.json',{...head,version:2,items:{}},'newer version'],['d.json',{...head,items:{'sfwl.save.2':'{oops'}},'damaged'],['e.json',{...head,items:{'evil.key':'1','__proto__x':'2'}},'no saves'],['f.json',{...head,items:[]},'isn'],['big.json','x'.repeat(2.1e7),'too big']]){await give(write(n,o));t.ok((await note()).includes(say),n+' said: '+await note());t.ok(!await p.eval("document.querySelector('#ask').open"),n+' asked');t.same(await all(),a,n)}
  });
  await t('a running game blocks loading, so it cannot save over the backup',async()=>{
    const g=await b.open(BASE+'#snake',[1366,768]);await g.until("document.body.classList.contains('gaming')");const a=await all();await give(file);t.ok(/game tabs/.test(await note()),'said: '+await note());delete a['berbs.games.recent'];const z=await all();delete z['berbs.games.recent'];t.same(z,a);
    await g.close();await sleep(300);await give(file);t.ok(await p.eval("document.querySelector('#ask').open"),'still blocked');await p.key('Escape');await sleep(100);t.ok(!await p.eval("document.querySelector('#ask').open"));
  });
  await t('a browser that blocks saving can still use the site and play',async()=>{
    const q=await b.open('about:blank',[1366,768]);await q.send('Page.addScriptToEvaluateOnNewDocument',{source:"for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('blocked','SecurityError')}})"});
    await q.go(BASE+'#/home');await q.until("!document.querySelector('#boot')");for(const h of ['games','mini','recent','favorites','whats-new','profile','settings','about']){await q.eval("location.hash='#/"+h+"';1");await sleep(70);t.ok(await q.eval("document.querySelector('#view').childElementCount>0"),h)}
    await q.eval("location.hash='#/home';1");await sleep(80);await q.click('.shelf.main [data-heart=drift]');await q.until("/until you close/.test(document.querySelector('#notice').textContent)",8000);
    await q.go(BASE+'?x#snake');await q.until("document.body.classList.contains('gaming')");await q.go(BASE+'?y#drift-rng');await q.gameUp("typeof data==='object'");t.same(q.problems.filter(x=>!/SecurityError|blocked/.test(x)),[]);await q.close();
  });
  await t('no errors',async()=>t.same(p.problems,[]));
}finally{const bad=t.done();await b.close();await tidy(dir);process.exitCode=bad?1:0}})();
