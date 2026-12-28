'use strict';
// Getting into the dashboard: the first set-up, opening it with PIN and key file, and everything that must not work.
const fs=require('node:fs'),path=require('node:path');
const {launch,suite}=require('../driver.cjs'),{office,owner,page,wrong,title,onScreen,send,signIn,key,drop,openDesk,saysNo}=require('../admin.cjs');
const {word,digits,join,makeKey}=require('../server.cjs'),{fill,text,soon,real,askOpen,askGone}=require('../cloud.cjs'),{buildAdmin}=require('../../tools/build.cjs');

(async()=>{
  const o=await office(),{s}=o,b=await launch(),t=suite('The door of the dashboard');
  try{
    const refused=async(p,values)=>{if(values)await fill(p,'#door',values);await send(p,'#door');return wrong(p)},file=(name,content)=>{fs.writeFileSync(o.file(name),content);return o.file(name)};
    await b.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:o.usb});

    await t('without a server the page says so and shows no sign-in',async()=>{
      o.pages['/off.html']=buildAdmin({backend:{url:'',key:''}});const p=await b.open(o.base+'off.html',[1366,768]);await onScreen(p,'Not switched on yet');
      t.same([await p.eval("document.querySelectorAll('form,input').length"),/ACCOUNTS-SETUP/.test(await text(p,'#view')),p.problems],[0,true,[]]);await p.close();
    });
    await t('inside another page it shows nothing to click on',async()=>{
      o.pages['/frame.html']='<!doctype html><link rel="icon" href="data:,"><title>frame</title><iframe src="admin.html" width="900" height="600"></iframe>';const p=await b.open(o.base+'frame.html',[1366,768]);
      await p.until("/Open it on its own/.test(document.querySelector('iframe').contentDocument.querySelector('#view').textContent)");t.same(await p.eval("document.querySelector('iframe').contentDocument.querySelectorAll('form,input').length"),0);await p.close();
    });
    await t('only its own scripts run, and it can talk to nobody else',async()=>{
      const p=await page(b,o);await onScreen(p,'Sign in');
      const got=await p.eval("await (async()=>{document.body.insertAdjacentHTML('beforeend','<img src=x onerror=\"window.bad=1\"><a id=trap href=\"javascript:window.bad=2\">x</a>');const s=document.createElement('script');s.textContent='window.bad=3';document.body.append(s);document.querySelector('#trap').click();const other=await fetch('http://127.0.0.1:9/').then(()=>'sent',e=>e.name);await new Promise(r=>setTimeout(r,300));return [window.bad||0,other]})()");
      t.same(got,[0,'TypeError']);t.ok(p.problems.some(x=>/Content Security Policy/.test(x)),'the browser did not say why');await p.close();
    });

    const first=await join(s,'First_Boss'),pin=digits(),code=s.settings.ADMIN_SETUP_CODE,sent=[];let keyText='',codes=[];
    s.loseAnswer(x=>{sent.push(x);return false});   // loses nothing, only listens
    const p=await page(b,o);
    await t('a player who is not the admin only gets the question for the set-up code, and a wrong one is refused',async()=>{
      t.same(await signIn(p,first.username,'not-the-password'),'That username and password do not belong together.');t.same(await signIn(p,first.username,first.password),'');await onScreen(p,'Set up the dashboard');
      await p.shot('admin-setup');t.ok(!await p.eval("!!document.querySelector('.desk')"));t.same([(await first.call('admin.data',{admin:'0'.repeat(64)})).code,(await first.call('admin.challenge')).code],['locked','not-admin']);
    });
    await t('the first set-up: every step says what is missing',async()=>{
      t.same(await refused(p),'Type the set-up code.');t.same(await refused(p,{code:word()+word(),pin:'12345'}),'A PIN is 6 to 12 digits.');t.same(await refused(p,{pin,again:digits()}),'The two PINs are not the same.');t.same(await refused(p,{again:pin}),'Make your key file, and drop it into the box to check it.');
    });
    await t('the key file is made here, goes onto the drive, and has to be dropped back in',async()=>{
      // The window that asks where to save cannot be used in a test, so this plays a person who first says no and then yes.
      await p.eval("window.showSaveFilePicker=async()=>{throw new DOMException('no','AbortError')};1");await p.click('#keyMake');await p.until("!document.querySelector('#keyMake').disabled");t.ok(await p.eval("document.querySelector('#keyBack').hidden"),'went on without a file');
      await p.eval("window.showSaveFilePicker=async o=>({createWritable:async()=>({write:async x=>{window.wrote=[o.suggestedName,x]},close:async()=>{}})});1");await p.click('#keyMake');await p.until("!document.querySelector('#keyBack').hidden");const [name]=await p.eval('window.wrote');t.same(name,'berbs-admin-key.json');
      // Without that window (Firefox, Safari) it is a normal download. The key from before does not count any more.
      const old=file('old.json',(await p.eval('window.wrote'))[1]);await p.eval("window.showSaveFilePicker=undefined;1");await p.click('#keyLabel');await p.eval("document.querySelector('#keyLabel').select();1");await p.send('Input.insertText',{text:'Red <drive>'});await p.click('#keyMake');
      await soon(()=>fs.existsSync(o.file(name)),9000,'no file arrived');await soon(()=>{keyText=fs.readFileSync(o.file(name),'utf8');return keyText.length>300},5000,'the file is empty');await p.until("/Downloads folder/.test(document.querySelector('#keyNote').textContent)");
      const k=JSON.parse(keyText);t.same([k.app,k.kind,k.label,/^[\w-]{43}$/.test(k.privateKey.d)],['berbs-games','admin-key','Red <drive>',true]);
      t.same([await key(p,old),await text(p,'#dropNote')],[false,'That is a different key. Drop the one you just made.']);t.same(await refused(p),'Make your key file, and drop it into the box to check it.');
      await drop(p,'#drop',[o.file(name)]);await p.until("document.querySelector('#drop').classList.contains('is-good')");t.same(await text(p,'#drop b'),'Red <drive>');await p.shot('admin-setup-key');
    });
    await t('a wrong code and an easy PIN are refused by the server',async()=>{
      t.ok(/set-up code does not work/.test(await refused(p)));t.same(await refused(p,{code,pin:'12345678',again:'12345678'}),'That PIN is too easy to guess.');t.same(s.count('admins'),0);
    });
    await t('then it is done: eight recovery codes that cannot be clicked away, and the open dashboard',async()=>{
      await fill(p,'#door',{pin,again:pin});await send(p,'#door');await askOpen(p,'Your recovery codes');codes=await p.eval("[...document.querySelectorAll('#codes code')].map(x=>x.textContent)");t.same([codes.length,new Set(codes).size,codes.every(c=>/^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/.test(c))],[8,8,true]);
      for(let i=0;i<3;i++)await p.key('Escape');await askOpen(p,'Your recovery codes');await p.click('#askYes');t.same(await saysNo(p),'Save the codes first. Then tick the box.');await p.shot('admin-codes');
      await p.click('#askForm [name=kept]');await p.click('#askYes');await askGone(p);t.same([await title(p),s.count('admins'),s.count('admin_keys')],['Hello, boss',1,1]);t.ok(!await p.eval("document.documentElement.outerHTML.includes("+JSON.stringify(codes[0])+")"),'a code is still in the page');
    });
    await t('the secret half of the key never left the browser, and the PIN and codes are stored only as fingerprints',async()=>{
      const k=JSON.parse(keyText).privateKey,all=sent.join('\n');t.same([all.includes(k.d),all.includes(k.x),/admin\.setup/.test(all)],[false,true,true]);
      const db=['admins','admin_codes','admin_keys','admin_log','admin_setups','admin_sessions'].map(x=>JSON.stringify(s.db.prepare('select * from '+x).all())).join();t.same([k.d,pin,code,...codes].filter(x=>db.includes(x)),[]);
    });
    await t('the same set-up code does not work a second time, for nobody',async()=>{
      const other=await join(s,'Second_Boss'),made=await makeKey();t.same((await other.call('admin.setup',{code,pin:digits(),key:{id:made.id,label:'x',publicKey:made.publicKey}})).code,'setup-code');t.same(s.db.prepare('select username from players join admins on player=id').all().map(r=>r.username),['First_Boss']);
    });

    const me={username:first.username,password:first.password,pin,keyFile:o.file('berbs-admin-key.json')};
    await t('opening it takes the account, the PIN and the right key together; the answer never says which one was wrong',async()=>{
      const p=await page(b,o);t.same(await signIn(p,me.username,me.password),'');await onScreen(p,'Open the dashboard');await p.shot('admin-unlock');
      t.same([await refused(p),await refused(p,{pin})],['A PIN is 6 to 12 digits.','Drop your key file into the box first.']);const k=JSON.parse(keyText),note=async f=>[await key(p,f),await text(p,'#dropNote')];
      t.same(await note(file('photo.json','not even json')),[false,'That is not a key file.']);t.same((await note(file('save.json','{"app":"berbs-games","kind":"backup"}')))[0],false);t.same(await note(file('broken.json',JSON.stringify({...k,privateKey:{...k.privateKey,d:k.privateKey.x}}))),[false,'This key file is damaged.']);t.same((await note(file('big.json',' '.repeat(20000))))[0],false);
      const NO='That did not work. Check your PIN and your key file.';t.same([await key(p,file('stranger.json',(await makeKey()).file)),await refused(p,{pin})],[true,NO]);t.same(await title(p),'Open the dashboard');
      t.same([await key(p,me.keyFile),await refused(p,{pin:digits()})],[true,NO]);await fill(p,'#door',{pin});await send(p,'#door');await onScreen(p,'Hello, boss');
      t.same(s.db.prepare("select action from admin_log where action like 'unlock%' order by id").all().map(r=>r.action),['unlock refused','unlock refused','unlocked']);await p.close();
    });
    await t('a file that lands next to the box does not make the browser leave the page',async()=>{
      const p=await page(b,o);t.same(await signIn(p,me.username,me.password),'');await onScreen(p,'Open the dashboard');await drop(p,'.desk-word',[me.keyFile]);await drop(p,'.door h1',[me.keyFile]);t.same([await title(p),await p.eval('location.pathname')],['Open the dashboard','/admin.html']);await p.close();
    });
    await t('a lost USB drive: PIN and recovery code open it, each code once, and it says what to do next',async()=>{
      const p=await page(b,o),NO='That did not work. Check your PIN and your recovery code.';t.same(await signIn(p,me.username,me.password),'');await p.click('[data-door=lost]');t.same(await refused(p,{pin}),'Type one of your recovery codes.');t.same(await refused(p,{pin,recovery:'AAAA-BBBB-CCCC-DDDD'}),NO);
      await fill(p,'#door',{pin,recovery:codes[2].toLowerCase()});await send(p,'#door');await onScreen(p,'Hello, boss');t.ok(/Make a new USB key/.test(await text(p,'.todos')));await p.shot('admin-overview-lost');
      await p.click('#lockNow');await onScreen(p,'Open the dashboard');await p.click('[data-door=lost]');t.same(await refused(p,{pin,recovery:codes[2]}),NO);await p.close();
    });
    await t('everything lost: a new set-up code starts over, and the old key is worth nothing',async()=>{
      s.settings.ADMIN_SETUP_CODE=word()+word();const p=await page(b,o),next=digits();t.same(await signIn(p,me.username,me.password),'');await p.click('[data-door=lost]');await p.click('[data-door=setup]');await onScreen(p,'Set up the dashboard');fs.rmSync(me.keyFile);
      await p.eval("window.showSaveFilePicker=undefined;1");await p.click('#keyMake');await soon(()=>fs.existsSync(me.keyFile)&&fs.readFileSync(me.keyFile,'utf8').length>300,9000,'no file arrived');t.ok(await key(p,me.keyFile));
      await fill(p,'#door',{code:s.settings.ADMIN_SETUP_CODE,pin:next,again:next});await send(p,'#door');await askOpen(p,'Your recovery codes');await p.click('#askForm [name=kept]');await p.click('#askYes');await askGone(p);await p.click('#lockNow');await onScreen(p,'Open the dashboard');
      const old=file('old-key.json',keyText);t.same([await key(p,old),/did not work/.test(await refused(p,{pin}))],[true,true]);t.same([await key(p,old),/did not work/.test(await refused(p,{pin:next}))],[true,true]);t.ok(await key(p,me.keyFile));await fill(p,'#door',{pin:next});await send(p,'#door');await onScreen(p,'Hello, boss');await p.close();
    });
    await t('no errors, apart from the refusals',async()=>{t.same(real(p,/status of 40[013]/),[])});
  }finally{const bad=t.done();await b.close();await o.close();process.exitCode=bad?1:0}
})();
