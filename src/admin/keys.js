// Keys and security: USB keys, recovery codes, the PIN, open sessions, help for players who locked themselves out,
// and the log of everything that happened in here. Whatever could let somebody in for good asks for the PIN again.
const liveKeys=()=>data.keys.filter(k=>!k.revokedAt);
const HOW={key:'with a key',code:'with a recovery code',setup:'right after the set-up'};
function keyRow(k){
  return '<li class="cloud-row"><div><b>'+escText(k.label)+'</b><small>'+escText(k.revokedAt?'Switched off '+moment(k.revokedAt):(k.current?'You are using it right now. ':'')+'Made '+moment(k.createdAt)+(k.usedAt?', last used '+longAgo(k.usedAt):', never used'))+'</small></div>'+(k.revokedAt?'':'<button type="button" class="btn ghost small" data-key-do="off" data-id="'+escText(k.id)+'">Switch off</button>')+'</li>';
}
PANELS.keys={
  title:'Keys and security',text:'Everything that opens this dashboard.',
  html(){
    const knob=(what,label)=>'<button type="button" class="btn ghost small" data-key-do="'+what+'">'+label+'</button>',line=(title,text,button)=>'<div class="row"><div class="lead">'+title+'<small>'+text+'</small></div>'+button+'</div>',old=data.keys.filter(k=>k.revokedAt);
    return '<div class="cols"><div class="stack"><section class="pane"><h2>'+icon('i-key')+'USB keys</h2><ul class="cloud-rows" id="keyRows">'+liveKeys().map(keyRow).join('')+'</ul><div class="btn-row"><button type="button" class="btn go" data-key-do="add">Make another key</button></div><p class="fine">Lost a USB drive? Switch its key off here, and it is worth nothing any more. A second key on another drive is a good idea.</p>'+
        (old.length?'<details class="fold"><summary>Switched off ('+old.length+')</summary><ul class="cloud-rows">'+old.map(keyRow).join('')+'</ul></details>':'')+'</section></div>'+
      '<div class="stack"><section class="pane"><h2>'+icon('i-shield')+'Security</h2>'+line('Recovery codes',count(data.codes,'code')+' left. They help when the USB drive is lost.',knob('codes','New codes'))+line('PIN','Changing it locks every other open dashboard.',knob('pin','Change'))+
        line('Open dashboards',data.sessions.length>1?count(data.sessions.length,'dashboard')+' open. This one: '+HOW[data.session.how]+'.':'Only this one, opened '+HOW[data.session.how]+'.',data.sessions.length>1?knob('others','Lock the others'):'')+'</section>'+
      '<section class="pane"><h2>'+icon('i-me')+'Help a player</h2>'+line('New recovery code','For somebody who lost both password and code. First make sure that it is really their account.',knob('player','Make one'))+'</section></div></div>';
  }
};
const KEY_DO={
  async add(){
    let made=null;
    const done=await dialog({title:'Another key',wide:true,yes:'Switch it on',html:keyMaker('Second USB drive')+pinField('pin','Your PIN'),ready(){readyMaker(key=>{made=key})},
      run:async v=>{
        if(!made)return 'Make the key file, and drop it into the box to check it.';
        const bad=pinProblem(v.pin);if(bad)return bad;
        await boss('admin.key.add',{pin:v.pin,key:publicHalf(made)});
      }});
    if(done){await load();refresh('keys');tell('The new key works now.',3200)}
  },
  async off(id){
    const k=data.keys.find(k=>k.id===id),last=liveKeys().length<2;
    if(!await question('Switch off this key?','<p>'+escText(k.label)+'</p><p>It will never open the dashboard again.'+(k.current?' You came in with it, so the dashboard locks right away.':'')+'</p>'+(last?'<p class="wrong">This is your only key. Without another one you need your PIN and one of the recovery codes to get back in. '+count(data.codes,'code')+' left.</p>':''),'Switch it off'))return;
    const r=await boss('admin.key.revoke',{id});
    if(r.locked){shut('That key is switched off, and with it this dashboard is locked.');return}
    await load();refresh('keys');tell('That key is switched off.',3200);
  },
  async codes(){
    let codes=null;
    await dialog({title:'New recovery codes',yes:'Make new codes',html:'<p>You get eight new ones. The old ones stop working right away.</p>'+pinField('pin','Your PIN'),run:async v=>pinProblem(v.pin)||void(codes=(await boss('admin.codes.new',{pin:v.pin})).codes)});
    if(!codes)return;
    await showRecovery(codes,'The old ones are worth nothing now.');await load();refresh('keys');
  },
  async pin(){
    if(await dialog({title:'Change your PIN',yes:'Change it',html:pinField('pin','PIN now')+pinField('next','New PIN','6 to 12 digits.')+pinField('again','The new PIN again'),run:async v=>pinProblem(v.pin)||pinProblem(v.next,v.again)||void await boss('admin.pin.set',{pin:v.pin,next:v.next})})){await load();refresh('keys');tell('Your PIN is changed.',3200)}
  },
  async others(){await boss('admin.sessions.end');await load();refresh('keys');tell('Every other dashboard is locked.',3200)},
  async player(){
    let r=null;
    await dialog({title:'New code for a player',yes:'Make the code',html:'<p>Whoever has the code can set a new password and gets into the account with everything in it. Their old code stops working.</p>'+textField('username','Username','',20,'spellcheck="false" autocapitalize="none"')+pinField('pin','Your PIN'),
      run:async v=>!v.username.trim()?'Type the username.':pinProblem(v.pin)||void(r=await boss('admin.player.code',{username:v.username.trim(),pin:v.pin}))});
    if(r)await showCodes('Code for '+r.username,[r.code],'Give it only to the real owner of the account. They use it on the website under "Forgot your password?".','berbs-games-code-'+r.username+'.txt',"Berb's Games: new recovery code for "+r.username);
  }
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-key-do]');if(b)press(b,()=>KEY_DO[b.dataset.keyDo](b.dataset.id))});

// ---- the log
let logLines=null;
const logRows=()=>logLines===null?'<p class="none-yet">One moment...</p>':'<table class="scores log-table"><thead><tr><th scope="col">When</th><th scope="col">What</th><th scope="col">Who</th></tr></thead><tbody>'+logLines.map(r=>'<tr'+(r.action==='unlock refused'?' class="odd"':'')+'><td>'+escText(moment(r.at))+'</td><td><b>'+escText(r.action)+'</b> '+escText(r.detail)+'</td><td>'+escText(r.who)+'</td></tr>').join('')+'</tbody></table>';
PANELS.log={
  title:'Log',text:'Who opened the dashboard, and what was changed. Look for things you did not do yourself.',
  html:()=>'<section class="pane" id="log">'+logRows()+'</section>',
  ready(){boss('admin.log').then(r=>{logLines=r.log;if($('#log'))$('#log').innerHTML=logRows()}).catch(e=>{if(e.code!=='locked'&&$('#log'))$('#log').innerHTML='<p class="wrong">'+escText(Api.why(e))+'</p>'})}
};
