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
    until:(code,ms=30000)=>p.until(`(()=>{const A=globalThis.INSIDE&&INSIDE.app,S=A&&A.stage,y=A&&A.play,W=A&&A.over;return ${code}})()`,ms),
    ready:()=>g.until('S&&A.ui.loadBox&&A.ui.loadBox.hidden&&A.loop&&true',60000),
    async size(w,h,...more){await p.size(w,h,...more);await sleep(120)},
    // From an empty browser, or with a save
    async start(data=null){await p.go(url);await p.eval(`localStorage.clear();${data?`localStorage.setItem('${KEY}',${J(J({v:1,...data}))})`:''};1`);await g.reload()},
    async reload(){await p.go(url);await g.ready()},
    save:()=>p.eval(`JSON.parse(localStorage.getItem('${KEY}'))`),
    async mouse(x,y,{hold=25,buttons=true}={}){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});if(!buttons)return;await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1});await sleep(hold);await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})},
    async drag(from,to,{steps=8,pause=12,hold=60}={}){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:from[0],y:from[1]});await sleep(pause);await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:from[0],y:from[1],button:'left',buttons:1,clickCount:1});for(let i=1;i<=steps;i++){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:from[0]+(to[0]-from[0])*i/steps,y:from[1]+(to[1]-from[1])*i/steps,button:'left',buttons:1});await sleep(pause)}await sleep(hold);await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:to[0],y:to[1],button:'left',clickCount:1})},
    // The middle of a button, found by a selector or by its words. An error says what lies on top of it.
    async place(what){const r=await p.eval(`(()=>{const w=${J(what)},all=[...document.querySelectorAll(w.sel||w.in||'button')].filter(e=>e.getClientRects().length),e=typeof w==='string'?[...document.querySelectorAll(w)].filter(e=>e.getClientRects().length)[0]:all.filter(e=>!w.text||e.textContent.trim().startsWith(w.text))[w.at||0];if(!e)return 'there is no '+JSON.stringify(w);e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);if(!h||!(e===h||e.contains(h)||h.contains(e)))return JSON.stringify(w)+' is covered by '+(h?h.outerHTML.slice(0,90):'nothing');if(e.disabled)return JSON.stringify(w)+' is switched off';return [x,y]})()`);if(typeof r==='string')throw Error(r);return r},
    async press(what,wait=60){const [x,y]=await g.place(what);await g.mouse(x,y);await sleep(wait)},
    has:what=>g.place(what).then(()=>true,()=>false),
    async type(text,wait=30){for(const c of text){await p.key(c);await sleep(wait)}},
    // Where a point of the room is in the window: [x, y], or null if it is behind the camera
    spot:(...at)=>g.get(`(()=>{const v=A.view.spot(${at.join()});return v[2]<.05?null:[v[0],v[1]]})()`),
    // The game runs with its own time, as fast as the computer can: exact, and nobody has to wait
    hold:()=>g.run('A.asleep=true'),go:()=>g.run('A.asleep=false'),
    fast:(seconds,dt=1/60)=>p.eval(`(()=>{const A=INSIDE.app,n=Math.round(${seconds}/${dt});for(let i=0;i<n;i++)A.advance(${dt})})();1`),
    // …until something is true. Gives back the seconds that went by.
    quick:(code,most=30,dt=1/60)=>p.eval(`(()=>{const A=INSIDE.app,n=${Math.round(most/dt)};for(let i=0;i<n;i++){const S=A.stage,y=A.play,W=A.over;if(${code})return i*${dt};A.advance(${dt})}throw new Error(${J('never happened: '+code)})})()`),
    async mode(name,o={}){await p.eval(`globalThis.UP=0;INSIDE.app.start('${name}',${J({force:true,...o})}).then(()=>{UP=1},e=>{UP=String(e.stack)});1`);const r=await p.until('globalThis.UP',60000);if(r!==1)throw Error(r)},
    async close(){await b.close();server.close()}
  };return g;
}
// A save with every room, some coins and no welcome window
const rich=(o={})=>({welcomed:true,coins:5000,owned:{rooms:ALL},...o});
module.exports={table,rich,ALL,KEY,suite,sleep,ROOT,path};
