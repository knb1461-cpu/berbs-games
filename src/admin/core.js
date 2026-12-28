// The admin dashboard: what every part of it uses.
// The sign-in, the key and the open session live only in the memory of this page. Nothing of that is ever stored in the
// browser, and all of it is gone when the page closes. That is why reloading asks for everything again.
const CATALOG=%%GAMES%%,UPDATES=%%UPDATES%%,FILE_NEWS=%%CONTENT%%;
const memory=new Map();
// api.js keeps the sign-in in a "Store". On the website that is the browser's storage, here it is this memory.
const Store={BOX:'berbs.admin.',works:true,get:(name,fallback=null)=>memory.has(name)?memory.get(name):fallback,set:(name,value)=>{memory.set(name,value)}};

let account=null;   // {username, admin} of whoever is signed in
let desk=null;      // the open dashboard: {admin: its session, until, idle, how, line: what still waits for an answer}
let data=null;      // what the server last sent for the dashboard
let skew=0;         // how far this computer's clock is away from the server's
let heard=0;        // when the server last heard from this dashboard
const now=()=>Date.now()+skew;
const PANELS={};    // every tab adds itself: {title, text, html(), ready()}

// ---- words for times and games
const at=s=>{const t=Date.parse(s);return Number.isFinite(t)?t:null};
const moment=s=>at(s)===null?'':new Date(at(s)).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
const longAgo=s=>at(s)===null?'':Logic.ago(at(s),now());
const count=(n,one,many)=>n+' '+(n===1?one:many||one+'s');
const gameName=id=>id==='launcher'?'Launcher':id==='site'?'Website':(CATALOG.games.find(g=>g.id===id)||{title:id}).title;
// A date field speaks local time without a zone, the server wants the real moment.
const toField=s=>{if(at(s)===null)return '';const d=new Date(at(s));return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
const fromField=v=>{const t=v?new Date(v).getTime():NaN;return Number.isFinite(t)?new Date(t).toISOString():null};

// ---- asking the server. Every action sends the sign-in and the session along, and the server checks both each time.
// One goes after the other, so an old answer never lands on top of a newer one. When the dashboard was locked in the
// meantime, whatever still waits is dropped, and nobody looks at an answer that comes too late.
function boss(action,input={}){
  const mine=desk,open=()=>{if(!mine||desk!==mine)throw new Api.Problem('locked','The dashboard is locked. Open it again with your PIN and key.')};
  const job=(mine&&mine.line||Promise.resolve()).then(async()=>{
    open();
    try{
      const r=await Api.ask(action,{admin:mine.admin,...input},{timeout:20000});
      heard=Date.now();open();return r;
    }catch(e){
      if(desk===mine&&['locked','signed-out','not-admin'].includes(e.code))shut(e.message,e.code!=='locked');
      throw e;
    }
  });
  if(mine)mine.line=job.catch(()=>{});
  return job;
}
async function load(){
  const r=await boss('admin.data');
  skew=at(r.now)-Date.now();data=r;
}

// A button that does something: grey while it works, and it says what went wrong.
async function press(button,job){
  if(button.disabled)return;
  button.disabled=true;
  try{await job()}catch(e){if(e.code!=='locked')tell(Api.why(e),6000)}finally{button.disabled=false}
}
// The same for a form. job(values, button) may answer with a sentence that says what is wrong.
function onForm(form,job){
  const wrong=form.querySelector('.wrong'),buttons=[...form.querySelectorAll('button[type=submit]')];let busy=false;
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    busy=true;buttons.forEach(b=>{b.disabled=true});wrong.hidden=true;let bad='';
    try{bad=await job(Object.fromEntries(new FormData(form)),e.submitter)||''}catch(x){bad=Api.why(x)}
    busy=false;buttons.forEach(b=>{b.disabled=false});
    if(bad){wrong.textContent=bad;wrong.hidden=false;wrong.scrollIntoView({block:'nearest'})}
  };
}
const WRONG='<p class="wrong" role="alert" hidden></p>';

// ---- pieces the forms are made of
const option=(value,label,now)=>'<option value="'+escText(value)+'"'+(value===now?' selected':'')+'>'+escText(label)+'</option>';
const textField=(name,label,value,max,more='',hint='')=>'<label class="field">'+label+'<input type="text" name="'+name+'" value="'+escText(value||'')+'" maxlength="'+max+'" autocomplete="off" '+more+'>'+(hint?'<small>'+hint+'</small>':'')+'</label>';
// Dots instead of digits, but not a password field: browsers would offer to save the PIN, and it should not be on the computer.
const pinField=(name,label,hint='')=>'<label class="field">'+label+'<input type="text" class="dots" name="'+name+'" inputmode="numeric" autocomplete="off" maxlength="12" spellcheck="false" data-1p-ignore data-lpignore="true">'+(hint?'<small>'+hint+'</small>':'')+'</label>';
const pinProblem=(pin,again)=>!/^\d{6,12}$/.test(pin)?'A PIN is 6 to 12 digits.':again!==undefined&&pin!==again?'The two PINs are not the same.':'';

// Codes that are shown only once: recovery codes for the owner, or a new one for a player.
function showCodes(title,codes,why,file,note){
  return dialog({title,must:true,wide:codes.length>1,yes:'Done',html:'<p>'+why+'</p><div class="codes'+(codes.length>1?' many':'')+'" id="codes">'+codes.map(c=>'<code>'+escText(c)+'</code>').join('')+'</div><div class="btn-row"><button type="button" class="btn ghost" data-copy>'+icon('i-copy')+'Copy</button><button type="button" class="btn ghost" data-file>'+icon('i-down')+'Download</button></div><label class="tick"><input type="checkbox" name="kept"><span>I saved '+(codes.length>1?'them':'it')+' somewhere safe</span></label>',
    run:v=>v.kept?'':'Save '+(codes.length>1?'the codes':'the code')+' first. Then tick the box.',
    ready(box){
      box.querySelector('[data-copy]').onclick=async e=>{
        const b=e.currentTarget;
        try{await navigator.clipboard.writeText(codes.join('\n'));b.lastChild.textContent='Copied'}
        catch{getSelection().selectAllChildren($('#codes'));b.lastChild.textContent='Press Ctrl+C'}
      };
      box.querySelector('[data-file]').onclick=()=>download(file,note+'\r\n\r\n'+codes.join('\r\n')+'\r\n','text/plain');
    }});
}
const showRecovery=(codes,why)=>showCodes('Your recovery codes',codes,why+' If your USB drive gets lost, one of these opens the dashboard together with your PIN. Each code works once. Keep them away from the USB drive, on paper for example.','berbs-games-admin-recovery-codes.txt',"Berb's Games dashboard: recovery codes\r\nMade on "+dateStamp()+'\r\nEach one works once, together with the admin account and its PIN.');
