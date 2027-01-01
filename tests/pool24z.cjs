'use strict';
// Opens pool24z for the browser suites. The game is built in memory with its insides open (globalThis.INSIDE), on a small server
// of its own, and nothing of that is ever written into the project: the public game has no such door.
const {launch,sleep,suite,ROOT}=require('./driver.cjs'),path=require('node:path'),{serve}=require('../tools/serve.cjs'),{build}=require('../games/pool24z/build.cjs');
const KEY='pool24z.save.1',ALL=['bay','garage','train','hangar','shanghai','reef','lunar'];

async function table({size=[1366,768],args=[]}={}){
  const files=await build({test:true,write:false}),extra={};for(const f in files)extra['/games/pool24z/'+f]=files[f];
  const server=await serve({port:0,extra}),url=`http://localhost:${server.address().port}/games/pool24z/`,b=await launch({args:['--autoplay-policy=no-user-gesture-required',...args]}),p=await b.open(null,size),J=JSON.stringify;
  const g={p,b,url,files,sleep,
    // A: the program, S: what is running now, y: the table, W: the secrets
    get:code=>p.eval(`(()=>{const A=INSIDE.app,S=A.stage,y=A.play,W=A.over;return ${code}})()`),
    run:code=>p.eval(`(()=>{const A=INSIDE.app,S=A.stage,y=A.play,W=A.over;${code}})();1`),
    // Code that takes a while: gives back what it returns in the end
    async wait(code,ms=60000){await p.eval(`globalThis.OUT=null;(async()=>{const A=INSIDE.app;${code}})().then(v=>{OUT={v}},e=>{OUT={e:String(e.stack)}});1`);const r=await p.until('globalThis.OUT',ms);if(r.e)throw Error(r.e);return r.v},
    until:(code,ms=30000)=>p.until(`(()=>{const A=globalThis.INSIDE&&INSIDE.app,S=A&&A.stage,y=A&&A.play,W=A&&A.over;return ${code}})()`,ms),
    // Waits until the game has drawn some pictures: a slow or busy computer needs longer than a fixed time
    async drawn(n=3){await p.eval(`globalThis.DRAWN=0;(function f(){if(DRAWN++<${n})requestAnimationFrame(f)})();1`);await p.until(`globalThis.DRAWN>${n}`,8000)},
    ready:()=>g.until('S&&A.loop&&A.ui.cine&&!A.ui.cine.open&&(!A.ui.loadBox||A.ui.loadBox.hidden)',60000),
    async size(w,h,...more){await p.size(w,h,...more);await g.until(`!A.view||A.view.w===${w}&&A.view.h===${h}`,8000);await sleep(60)},
    // From an empty browser, or with a save. The money for the first visit of a day is already paid, unless raw is set.
    async start(data=null,{raw=false}={}){const d=new Date();if(data&&!raw&&!data.more)data={...data,more:{login:{day:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,n:1}}};await p.go(url);await p.eval(`localStorage.clear();${data?`localStorage.setItem('${KEY}',${J(J({v:1,...data}))})`:''};1`);await g.reload()},
    async reload(){await p.go(url);await g.ready()},
    save:()=>p.eval(`JSON.parse(localStorage.getItem('${KEY}'))`),
    async mouse(x,y,{hold=25,buttons=true}={}){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});if(!buttons)return;await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1});await sleep(hold);await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})},
    async drag(from,to,{steps=8,pause=12,hold=60}={}){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:from[0],y:from[1]});await sleep(pause);await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:from[0],y:from[1],button:'left',buttons:1,clickCount:1});for(let i=1;i<=steps;i++){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:from[0]+(to[0]-from[0])*i/steps,y:from[1]+(to[1]-from[1])*i/steps,button:'left',buttons:1});await sleep(pause)}await sleep(hold);await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:to[0],y:to[1],button:'left',clickCount:1})},
    // The middle of a button, found by a selector or by its words. An error says what lies on top of it.
    async place(what){const r=await p.eval(`(()=>{const w=${J(what)},all=[...document.querySelectorAll(w.sel||w.in||'button')].filter(e=>e.getClientRects().length),e=typeof w==='string'?[...document.querySelectorAll(w)].filter(e=>e.getClientRects().length)[0]:all.filter(e=>!w.text||e.textContent.trim().startsWith(w.text))[w.at||0];if(!e)return 'there is no '+JSON.stringify(w);e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);if(!h||!(e===h||e.contains(h)||h.contains(e)))return JSON.stringify(w)+' is covered by '+(h?h.outerHTML.slice(0,90):'nothing');if(e.disabled)return JSON.stringify(w)+' is switched off';return [x,y]})()`);if(typeof r==='string')throw Error(r);return r},
    // Waits a moment if the button is not there yet: the edge of the screen is drawn with the next picture
    async press(what,wait=60){let at;for(let i=0;!at;i++)try{at=await g.place(what)}catch(e){if(i>14)throw e;await sleep(70)}await g.mouse(...at);await sleep(wait)},
    has:what=>g.place(what).then(()=>true,()=>false),
    async type(text,wait=30){for(const c of text){await p.key(c);await sleep(wait)}},
    // Where a point of the room is in the window: [x, y], or null if it is behind the camera
    spot:(...at)=>g.get(`(()=>{const v=A.view.spot(${at.join()});return v[2]<.05?null:[v[0],v[1]]})()`),
    // The game runs with its own time, as fast as the computer can: exact, and nobody has to wait
    hold:()=>g.run('A.asleep=true'),go:()=>g.run('A.asleep=false'),
    fast:(seconds,dt=1/60)=>p.eval(`(()=>{const A=INSIDE.app,n=Math.round(${seconds}/${dt});for(let i=0;i<n;i++)A.advance(${dt})})();1`),
    // …until something is true. Gives back the seconds that went by.
    quick:(code,most=30,dt=1/60)=>p.eval(`(()=>{const A=INSIDE.app,n=${Math.round(most/dt)};for(let i=0;i<n;i++){const S=A.stage,y=A.play,W=A.over;if(${code})return i*${dt};A.advance(${dt})}throw new Error(${J('never happened: '+code)})})()`),
    // Chance from a seed: the same evening every time
    seed:n=>g.run(`let q=${n}>>>0;Math.random=()=>{q=(q+0x6D2B79F5)>>>0;let t=q;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}`),
    // What secrets and hidden achievements have paid so far. Some depend on luck or on the hour, so money is counted without them.
    gifts:()=>g.get("25*A.save.found+INSIDE.get('progress.js').ACHIEVEMENTS.reduce((s,a)=>s+(A.more.done[a.id]?a.coins:0),0)"),
    text:sel=>g.get(`((document.querySelector(${J(sel)})||{}).textContent||'')`),
    // One turn of the person in Normal, planned by the brain of Expert and then played with the buttons. false: the rack is over
    async turn(n=1){
      await g.quick("S.done||!A.ui.modal.hidden||S.mine&&['place','aim'].includes(y.phase)",240,1/20);if(await g.get('S.done'))return false;
      if(await g.get('!A.ui.modal.hidden')){await g.press({sel:'#modal button',text:'Play on'},30);return true}
      const q=await g.get(`(()=>{const {think,contextOf}=INSIDE.get('ai.js'),{random}=INSIDE.get('math.js'),w=think(y.sim,contextOf(S.match),'expert',random(${n}));let r;do r=w.next();while(!r.done);return r.value})()`);
      if(await g.get("y.phase==='place'")){await g.run(`y.move(${q.place[0]},${q.place[1]})`);await g.fast(.05);await g.press({text:'Place the cue ball here'},20)}
      await g.run(`y.angle=${q.angle};y.spin(${q.side},${q.up});y.power=${q.power}`);await g.fast(.05);for(let i=0;i<7&&await g.get(`y.call&&y.pocket!==${q.pocket}`);i++)await p.key('Tab');
      const at=await g.get('S.match.shots');await g.press('.shoot',10);await g.quick(`S.match.shots>${at}`,60,1/20);return true;
    },
    // Looks at everything on the top layer. bad: controls that are covered, cut off, nameless or tiny, words in almost the color of
    // what is behind them, and words nobody should ever read
    look:()=>p.eval(`(()=>{
      const on=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',m=document.querySelector('#modal'),s=document.querySelector('#screen'),f=document.querySelector('.fm'),box=!m.hidden?m:f&&!f.hidden?f:!s.hidden?s:document.querySelector('#ui'),bad=[],names=[],off=[];
      for(const e of box.querySelectorAll('button,input,select,textarea,a,[role=slider]')){
        if(!on(e)||e.closest('[inert]')||e.closest('[aria-hidden=true]'))continue;const l=e.closest('label'),name=(e.getAttribute('aria-label')||e.textContent.trim()||e.title||(l?l.textContent:'')||(e.labels&&e.labels[0]?e.labels[0].textContent:'')).trim().replace(/\\s+/g,' ').slice(0,44);(e.disabled?off:names).push(name);if(!name)bad.push('no name: '+e.outerHTML.slice(0,90));
        e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)bad.push('cut off: '+name+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));else if(!t||!(e===t||e.contains(t)||t.contains(e)||l&&l.contains(t)))bad.push('covered: '+name+' by '+(t?t.outerHTML.slice(0,80):'nothing'));
        const z=l?l.getBoundingClientRect():r;if(Math.min(z.width,z.height)<(e.closest('.board')?12:18))bad.push('tiny: '+name+' '+Math.round(z.width)+' x '+Math.round(z.height));if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow==='visible')bad.push('words do not fit: '+name);
      }
      const colors=s=>(s.match(/rgba?\\([^)]+\\)/g)||[]).map(t=>t.match(/[\\d.]+/g).map(Number)),light=c=>{const [r,g,b]=c.map(v=>v/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},solid=c=>c.length<4||c[3]>.7;
      const behind=e=>{for(;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e),g=/gradient/.test(c.backgroundImage)?colors(c.backgroundImage).filter(solid):[];if(g.length)return [0,1,2].map(i=>g.reduce((a,q)=>a+q[i],0)/g.length);const b=colors(c.backgroundColor)[0];if(b&&solid(b))return b}return null};
      for(const e of box.querySelectorAll('*')){if(e.closest('svg,[aria-hidden=true],:disabled,.chip.off,[inert]')||!on(e)||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;const b=behind(e);if(!b)continue;const x=light(colors(getComputedStyle(e).color)[0].slice(0,3)),y=light(b.slice(0,3)),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<4.5)bad.push('hard to read ('+k.toFixed(1)+'): '+e.textContent.trim().slice(0,40))}
      const text=box.innerText,w=/undefined|\\bNaN\\b|\\[object|\\bnull\\b|lorem|\\btodo\\b|infinity|\\{\\{|duck|\\bbirds?\\b|mascot|midnight break/i.exec(text);if(w)bad.push('strange word: '+text.slice(Math.max(0,w.index-30),w.index+40));if(box.id!=='ui'&&box.scrollWidth>box.clientWidth+1)bad.push('scrolls sideways by '+(box.scrollWidth-box.clientWidth));
      return {bad,names,off,text};
    })()`),
    async mode(name,o={}){await p.eval(`globalThis.UP=0;INSIDE.app.start('${name}',${J({force:true,...o})}).then(()=>{UP=1},e=>{UP=String(e.stack)});1`);const r=await p.until('globalThis.UP',60000);if(r!==1)throw Error(r)},
    async close(){await b.close();server.close()}
  };return g;
}
// A save with every room, some coins and no welcome window
const rich=(o={})=>({welcomed:true,coins:5000,owned:{rooms:ALL},...o});
module.exports={table,rich,ALL,KEY,suite,sleep,ROOT,path};
