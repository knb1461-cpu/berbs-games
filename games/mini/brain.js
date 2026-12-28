// Lets a bot think in the background (a Web Worker), so the page stays smooth meanwhile. "source" is one function that needs nothing
// from outside and gives back an object of functions. Where workers are not allowed, the same function simply runs right here.
function startBrain(source){
  let worker=null,here=null,no=0;const open=new Map();
  const local=q=>setTimeout(()=>{if(!open.delete(q.id))return;here=here||source();q.done(here[q.what](...q.args))},20);
  const giveUp=()=>{if(worker)worker.terminate();worker=null;[...open.values()].forEach(local)};
  try{
    const address=URL.createObjectURL(new Blob(['"use strict";const brain=('+source+')();onmessage=e=>{const q=e.data;postMessage({id:q.id,answer:brain[q.what](...q.args)})}'],{type:'text/javascript'}));
    worker=new Worker(address);worker.onerror=giveUp;
    worker.onmessage=e=>{const q=open.get(e.data.id);open.delete(e.data.id);if(q)q.done(e.data.answer)};
    setTimeout(()=>URL.revokeObjectURL(address),5000);
  }catch{worker=null}
  return {
    ask:(what,...args)=>new Promise(done=>{const q={id:++no,what,args,done};open.set(q.id,q);if(worker)worker.postMessage({id:q.id,what,args});else local(q)}),
    close(){open.clear();if(worker)worker.terminate();worker=null}
  };
}
// The four bots of the board games, from easy to strong.
const BOTS=[{id:'duck',name:'Berb',label:'Easy'},{id:'pig',name:'Pig',label:'Medium'},{id:'rage',name:'Rage duck',label:'Hard'},{id:'shush',name:'Shush',label:'Boss'}];
// Buttons for the four, with a crown on the ones that were beaten. pick(level) is called when the player changes it.
function botPicker(box,book,on,pick){
  let level=[0,1,2,3].includes(book.get('level',1))?book.get('level',1):1;
  const show=()=>{box.innerHTML=BOTS.map((b,i)=>'<button type="button" data-level="'+i+'" aria-pressed="'+(i===level)+'"'+(book.count('beat-'+b.id)?' class="beaten" title="You have beaten '+b.name+'"':'')+'><span class="face" aria-hidden="true">'+avatar(b.id)+'</span>'+b.label+'</button>').join('')};
  on(box,'click',e=>{const b=e.target.closest('button');if(!b)return;const n=Number(b.dataset.level);if(n===level)return;level=n;book.put('level',n);show();box.querySelector('[data-level="'+n+'"]').focus({preventScroll:true});tone([440+n*90],.05);pick(n)});
  show();
  return {get level(){return level},get bot(){return BOTS[level]},show};
}
