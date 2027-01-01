'use strict';
// A tiny browser driver for the tests: starts an invisible Chrome with its own throwaway profile (never your real
// one) and talks to it directly. Nothing to install. CHROME=<path> in the environment picks another browser.
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const ROOT=path.dirname(__dirname);
const PLACES=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'];
const CHROME=PLACES.find(p=>p&&fs.existsSync(p));
// tests/run.cjs fills these in: the address of the test server, and of the original site if git could find it.
const BASE=process.env.BASE||'',OLD=process.env.OLD_PAGE||'';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// Windows holds on to files for a moment after a program is gone. A folder that stays behind is no reason to fail.
const tidy=async dir=>{try{await fs.promises.rm(dir,{recursive:true,force:true,maxRetries:8,retryDelay:150})}catch{}};

async function launch(opts={}){
  if(!CHROME)throw Error('No Chrome or Edge found. Set CHROME to its full path.');
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'berb-test-'));
  const child=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--disable-sync','--mute-audio','--window-size=1366,768',...(opts.args||[]),'about:blank'],{stdio:'ignore',windowsHide:true}),gone=new Promise(r=>child.once('exit',r));
  const portFile=path.join(profile,'DevToolsActivePort');
  let port,wsPath;for(let i=0;i<600&&!wsPath;i++){await sleep(100);try{[port,wsPath]=fs.readFileSync(portFile,'utf8').trim().split('\n')}catch{}}
  if(!wsPath){child.kill();await tidy(profile);throw Error('The browser did not start within a minute')}
  const ws=new WebSocket('ws://127.0.0.1:'+port+wsPath);
  await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
  // browser.early: a script that every new tab runs before anything else.
  let n=0;const waiting=new Map(),pages=new Map(),browser={pages,child,profile,early:'',asked:new Set()};
  // A tab that crashed or froze never answers. That has to become a failed test, not an endless one.
  const send=(method,params={},sessionId)=>new Promise((ok,no)=>{
    if(ws.readyState!==1)return no(Error(method+': the browser is gone'));
    const id=++n,late=setTimeout(()=>{waiting.delete(id);no(Error(method+': no answer from the browser for a minute'))},6e4),end=f=>v=>{clearTimeout(late);f(v)};
    waiting.set(id,{ok:end(ok),no:end(no),method,sessionId});ws.send(JSON.stringify({id,method,params,sessionId}));
  });
  // Whoever still waits for an answer has to hear that none will come. Otherwise a test could end without a word.
  ws.onclose=()=>{for(const w of waiting.values())w.no(Error(w.method+': the browser is gone'));waiting.clear()};
  browser.send=send;
  const attaching=[];
  ws.onmessage=async e=>{
    const m=JSON.parse(e.data);
    if(m.id){const w=waiting.get(m.id);waiting.delete(m.id);if(!w)return;if(m.error)w.no(Error(w.method+': '+m.error.message));else w.ok(m.result);return}
    if(m.method==='Target.attachedToTarget'&&m.params.targetInfo.type==='page'){
      browser.seen=(browser.seen||0)+1;const p=new Page(browser,m.params.sessionId,m.params.targetInfo);pages.set(m.params.sessionId,p);
      const job=p.ready();attaching.push(job);await job.catch(e=>{browser.trouble=(browser.trouble||'')+' '+e.message});
      return;
    }
    if(m.method==='Target.detachedFromTarget'){
      // A click that closes its tab now and then takes its own answer along. The click has done its job then. Nothing else can be answered any more.
      for(const [id,w] of waiting)if(w.sessionId===m.params.sessionId){waiting.delete(id);if(w.method.startsWith('Input.'))w.ok({});else w.no(Error(w.method+': the tab is closed'))}
      const p=pages.get(m.params.sessionId);if(p){p.closed=true;pages.delete(m.params.sessionId)}return}
    const p=pages.get(m.sessionId);if(p)p.event(m);
  };
  await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:true,flatten:true});
  browser.open=async(url,size)=>{
    const before=new Set(pages.values());
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    let p;for(let i=0;i<500;i++){p=[...pages.values()].find(x=>x.info.targetId===targetId);if(p&&p.isReady)break;await sleep(50)}
    if(size)await p.size(...size);
    if(url)await p.go(url);
    return p;
  };
  browser.waitPage=async(test,ms=60000)=>{const end=Date.now()+ms;while(Date.now()<end){for(const p of pages.values())if(p.isReady&&!p.closed){try{if(await test(p))return p}catch{}}await sleep(80)}throw Error('No page appeared. Open: '+[...pages.values()].map(p=>(p.isReady?'ready ':'NOT READY ')+p.info.url).join(' | ')+' seen: '+browser.seen)};
  browser.close=async()=>{const late=setTimeout(()=>child.kill(),8000);try{await send('Browser.close')}catch{}await gone;clearTimeout(late);await tidy(profile)};
  return browser;
}

class Page{
  constructor(browser,session,info){Object.assign(this,{browser,session,info,problems:[],logs:[],contexts:new Map(),isReady:false,closed:false})}
  send(m,p){return this.browser.send(m,p,this.session)}
  async ready(){
    await Promise.all([this.send('Page.enable'),this.send('Runtime.enable'),this.send('Log.enable'),this.send('Network.enable'),this.send('Inspector.enable')]);
    if(this.browser.early)await this.send('Page.addScriptToEvaluateOnNewDocument',{source:this.browser.early});
    await this.send('Runtime.runIfWaitingForDebugger');
    this.isReady=true;
  }
  event(m){
    if(m.method==='Network.requestWillBeSent')this.browser.asked.add(m.params.request.url);
    if(m.method==='Runtime.executionContextCreated')this.contexts.set(m.params.context.id,m.params.context);
    if(m.method==='Runtime.executionContextDestroyed')this.contexts.delete(m.params.executionContextId);
    if(m.method==='Runtime.executionContextsCleared')this.contexts.clear();
    if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;this.problems.push('exception: '+((d.exception&&d.exception.description)||d.text)+' @'+(d.url||'').slice(-40)+':'+d.lineNumber)}
    if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')this.problems.push('console.error: '+m.params.args.map(a=>a.value||a.description).join(' '));
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')this.problems.push('log: '+m.params.entry.text+' '+(m.params.entry.url||''));
    if(m.method==='Inspector.targetCrashed')this.problems.push('the tab crashed');
    if(m.method==='Page.javascriptDialogOpening'){this.dialog=m.params;this.send('Page.handleJavaScriptDialog',{accept:true}).catch(()=>{})}
  }
  async eval(code){
    const r=await this.send('Runtime.evaluate',{expression:code,awaitPromise:true,returnByValue:true,userGesture:true,replMode:true});
    if(r.exceptionDetails)throw Error('page script: '+((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text));
    return r.result.value;
  }
  // Runs code inside the big game's own frame.
  async game(code){
    const c=[...this.contexts.values()].filter(c=>c.auxData&&c.auxData.isDefault&&c.auxData.frameId!==this.info.targetId).pop();
    if(!c)throw Error('no game frame');
    const r=await this.send('Runtime.evaluate',{expression:code,contextId:c.id,awaitPromise:true,returnByValue:true,userGesture:true,replMode:true});
    if(r.exceptionDetails)throw Error('game script: '+((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text));
    return r.result.value;
  }
  async gameUp(test,ms=60000){const end=Date.now()+ms;let last;while(Date.now()<end){try{if(await this.eval("!!document.querySelector('iframe')&&document.querySelector('iframe').contentDocument.readyState==='complete'")&&await this.game(test))return}catch(e){last=e.message}await sleep(100)}throw Error('game not ready: '+test+' '+(last||''))}
  // Waiting ends as soon as the thing is there. The times are only for giving up, and generous on purpose: somebody may be
  // playing something big on the same computer. How fast the site is gets measured in the tests that are about that.
  async go(url){await this.send('Page.navigate',{url});await this.until("document.readyState==='complete'",60000)}
  async until(code,ms=30000){const end=Date.now()+ms;let last;while(Date.now()<end){try{last=await this.eval(code);if(last)return last}catch(e){last=e.message}await sleep(60)}throw Error('Timed out waiting for: '+code+' (last: '+JSON.stringify(last)+')')}
  async size(w,h,mobile=false,scale=1){await this.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile});if(mobile)await this.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})}
  async spot(sel){
    return this.eval(`(()=>{const e=typeof ${JSON.stringify(sel)}==='string'&&document.querySelector(${JSON.stringify(sel)});if(!e)throw Error('nothing matches ${sel.replace(/['\\]/g,'')}');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}})()`);
  }
  async click(sel,opt={}){
    const p=typeof sel==='string'?await this.spot(sel):sel;
    if(typeof sel==='string'){
      const hit=await this.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),h=document.elementFromPoint(${p.x},${p.y});return !!h&&(e===h||e.contains(h)||h.contains(e))||(h?h.outerHTML.slice(0,120):'nothing')})()`);
      if(hit!==true)throw Error(sel+' is covered by '+hit);
    }
    const o={x:p.x,y:p.y,button:opt.button||'left',clickCount:1,modifiers:opt.modifiers||0};
    await this.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});
    await this.send('Input.dispatchMouseEvent',{type:'mousePressed',...o});
    await this.send('Input.dispatchMouseEvent',{type:'mouseReleased',...o});
  }
  async key(key,opt={}){
    const map={Enter:[13,'\r'],Tab:[9],Escape:[27],' ':[32,' '],ArrowUp:[38],ArrowDown:[40],ArrowLeft:[37],ArrowRight:[39],Backspace:[8]};
    const [code,text]=map[key]||[key.toUpperCase().charCodeAt(0),key.length===1?key:undefined];
    const o={key,code:opt.code||(key.length===1&&/[a-z]/i.test(key)?'Key'+key.toUpperCase():key===' '?'Space':key==='/'?'Slash':key),windowsVirtualKeyCode:key==='/'?191:key==='.'?190:code,modifiers:opt.modifiers||0};
    await this.send('Input.dispatchKeyEvent',{type:text&&!opt.modifiers?'keyDown':'rawKeyDown',...o,...(text&&!opt.modifiers?{text}:{})});
    if(opt.hold)await sleep(opt.hold);
    await this.send('Input.dispatchKeyEvent',{type:'keyUp',...o});
  }
  async type(text){for(const ch of text)await this.key(ch)}
  // Picks files in a file field, like a person in the file window.
  async files(sel,paths){const r=await this.send('Runtime.evaluate',{expression:'document.querySelector('+JSON.stringify(sel)+')'});await this.send('DOM.setFileInputFiles',{files:paths,objectId:r.result.objectId})}
  // Pictures are only taken when SHOTS=<folder> is set in the environment. Chrome never draws a tab that is behind another one.
  async shot(name,opt={}){if(!process.env.SHOTS)return;fs.mkdirSync(process.env.SHOTS,{recursive:true});const r=await Promise.race([this.send('Page.captureScreenshot',{format:'png',...opt}),sleep(9000).then(()=>null)]);if(!r)throw Error('no picture of '+name+': the page is behind another one');fs.writeFileSync(path.join(process.env.SHOTS,name+'.png'),Buffer.from(r.data,'base64'))}
  async close(){await this.browser.send('Target.closeTarget',{targetId:this.info.targetId});for(let i=0;i<100&&!this.closed;i++)await sleep(20)}
}

// A minimal test list with clear output. Every line is printed at once, so a suite that hangs shows how far it came.
function suite(name){
  let good=0,bad=0;console.log('== '+name);
  const t=async(label,fn)=>{try{const note=await fn();good++;console.log('PASS  '+label+(note?'  ['+note+']':''))}catch(e){bad++;console.log('FAIL  '+label+'\n      '+String(e.message||e).split('\n').slice(0,4).join('\n      '))}};
  t.ok=(v,msg)=>{if(!v)throw Error(msg||'was not true')};
  t.same=(a,b,msg)=>{const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y)throw Error((msg||'different')+': got '+String(x).slice(0,300)+' expected '+String(y).slice(0,300))};
  t.done=()=>{console.log(good+' passed, '+bad+' failed');return bad};
  return t;
}
module.exports={launch,sleep,tidy,suite,ROOT,BASE,OLD};
