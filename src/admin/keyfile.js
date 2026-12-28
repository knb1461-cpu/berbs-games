// The key file on the USB drive.
// It holds a private key that is made right here in the browser. The server only ever gets the public half, which can
// check a signature but can never make one. To open the dashboard, the server asks a question that is different every
// time, and this page signs it with the key. The key itself is never sent anywhere, and this page forgets it afterwards.
const KEY_FILE='berbs-admin-key.json',CURVE={name:'ECDSA',namedCurve:'P-256'},SIGN={name:'ECDSA',hash:'SHA-256'};
const letters=s=>new TextEncoder().encode(s);
const publicHalf=k=>({id:k.id,label:k.label,publicKey:{x:k.x,y:k.y}});

async function makeKey(label){
  const pair=await crypto.subtle.generateKey(CURVE,true,['sign','verify']),{kty,crv,x,y,d}=await crypto.subtle.exportKey('jwk',pair.privateKey);
  return JSON.stringify({app:'berbs-games',kind:'admin-key',version:1,note:'Private. Whoever has this file and your PIN can open your dashboard. Keep it on your USB drive only.',id:randomId(),label,createdAt:new Date().toISOString(),privateKey:{kty,crv,x,y,d}},null,1);
}

// Takes a dropped file and gives back a key that can sign, or says what is wrong with the file.
async function readKeyFile(file){
  const no=text=>{throw new Api.Problem('file',text)};
  if(file.size>10000)no('That is not a key file. It is much too big.');
  let k;try{k=JSON.parse(await file.text())}catch{no('That is not a key file.')}
  if(!Rules.isObject(k)||k.app!=='berbs-games'||k.kind!=='admin-key')no('That is not a key file. The right one is called '+KEY_FILE+'.');
  if(k.version!==1)no('This key file is from a newer version of the website.');
  const p=k.privateKey;
  if(typeof k.id!=='string'||!/^[a-z0-9]{12,40}$/.test(k.id)||!Rules.isObject(p)||[p.x,p.y,p.d].some(v=>typeof v!=='string'))no('This key file is damaged.');
  try{
    const half={kty:'EC',crv:'P-256',x:p.x,y:p.y},secret=await crypto.subtle.importKey('jwk',{...half,d:p.d},CURVE,false,['sign']),open=await crypto.subtle.importKey('jwk',half,CURVE,false,['verify']);
    const sign=async text=>new Uint8Array(await crypto.subtle.sign(SIGN,secret,letters(text)));
    if(!await crypto.subtle.verify(SIGN,open,await sign('test'),letters('test')))throw Error('the halves do not belong together');
    return {id:k.id,label:String(k.label||'').slice(0,60)||'Admin key',x:p.x,y:p.y,sign:async text=>btoa(String.fromCharCode(...await sign(text)))};
  }catch{no('This key file is damaged.')}
}

// Straight onto the USB drive where the browser can do that, so the key never lies around in the Downloads folder.
// Answers 'saved' (the person picked the place), 'downloaded', or '' when they changed their mind.
async function keepKey(text){
  if(!window.showSaveFilePicker){download(KEY_FILE,text,'application/json');return 'downloaded'}
  let place;
  try{place=await showSaveFilePicker({suggestedName:KEY_FILE,types:[{description:'Admin key',accept:{'application/json':['.json']}}]})}
  catch(e){if(e.name==='AbortError')return '';download(KEY_FILE,text,'application/json');return 'downloaded'}
  const out=await place.createWritable();await out.write(text);await out.close();
  return 'saved';
}

// ---- the box a key file is dropped on. A click, or the keyboard, opens the normal file window instead.
const dropBox=(title,text)=>'<label class="drop" id="drop"><input type="file" id="keyFile" accept=".json,application/json"><span class="drop-pic">'+icon('i-key')+'</span><span class="drop-text"><b>'+title+'</b><small>'+text+'</small></span></label><p class="fine" id="dropNote" role="status"></p>';
// got(key) runs for every good file, and with null when a wrong one was dropped.
function readyDrop(got){
  const box=$('#drop'),input=$('#keyFile'),title=box.querySelector('b'),before=title.textContent;
  const take=async file=>{
    if(!file)return;
    let key=null,wrong='';
    try{key=await readKeyFile(file)}catch(e){wrong=Api.why(e)}
    input.value='';
    if(!box.isConnected)return;
    box.classList.toggle('is-good',!!key);box.classList.toggle('is-bad',!key);
    title.textContent=key?key.label:before;
    const note=$('#dropNote');note.textContent=key?'This key works. It stays on your computer.':wrong;note.classList.toggle('wrong',!key);
    got(key);
  };
  input.onchange=()=>take(input.files[0]);
  box.ondragenter=box.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';box.classList.add('is-over')};
  box.ondragleave=e=>{if(!box.contains(e.relatedTarget))box.classList.remove('is-over')};
  box.ondrop=e=>{
    e.preventDefault();box.classList.remove('is-over');
    if(e.dataTransfer.files.length>1){$('#dropNote').textContent='One file at a time, please.';return}
    take(e.dataTransfer.files[0]);
  };
}
// A file that lands next to the box must not make the browser open it and leave this page.
for(const kind of ['dragover','drop'])addEventListener(kind,e=>{if(!e.defaultPrevented){e.preventDefault();e.dataTransfer.dropEffect='none'}});

// ---- making a new key, step by step: make it, put it on the drive, drop it back in to see that it really works.
const keyMaker=label=>'<label class="field">Name of this key<input type="text" id="keyLabel" maxlength="60" autocomplete="off" value="'+escText(label)+'"></label><div class="btn-row"><button type="button" class="btn ghost" id="keyMake">'+icon('i-key')+'Make the key file</button></div><p class="fine" id="keyNote" role="status">Plug in your USB drive first. The file goes there.</p><div id="keyBack" hidden>'+dropBox('Now drop the file in here','From the USB drive, to check that it works. Or click to pick it.')+'</div>';
function readyMaker(got){
  let id='';   // the key that was made here last. Another one does not count.
  $('#keyMake').onclick=e=>press(e.currentTarget,async()=>{
    const text=await makeKey($('#keyLabel').value.trim()||'My USB drive'),how=await keepKey(text);
    if(!how)return;
    id=JSON.parse(text).id;got(null);
    $('#keyNote').textContent=how==='saved'?'Saved. Only this file can open your dashboard, so do not copy it to other places.':'The file '+KEY_FILE+' is in your Downloads folder. Move it to your USB drive, so it is not on this computer any more.';
    $('#keyBack').hidden=false;$('#keyMake').lastChild.textContent='Make another one';
  });
  readyDrop(key=>{
    if(key&&key.id!==id){$('#drop').classList.replace('is-good','is-bad');const n=$('#dropNote');n.textContent='That is a different key. Drop the one you just made.';n.classList.add('wrong');key=null}
    got(key);
  });
}
