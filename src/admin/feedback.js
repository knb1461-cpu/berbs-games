// Bug reports and ideas from players. Everything in here was typed by strangers, so it is only ever shown as plain text.
const KINDS={bug:['i-bug','Bug'],idea:['spark','Idea'],other:['i-horn','Message']};
const BOXES=[['new','New'],['seen','Seen'],['done','Done'],['','All']];
let box='new',mail=null;   // which messages, and the ones that were loaded

function mailRow(m){
  const [pic,word]=KINDS[m.kind]||KINDS.other,knob=(state,label)=>m.state===state?'':'<button type="button" class="btn ghost small" data-mail="'+state+'" data-id="'+m.id+'">'+label+'</button>';
  return '<article class="pane letter-row" data-row="'+m.id+'">'+icon(pic)+'<div><h3>'+word+(m.game?': '+titleHTML(gameName(m.game)):'')+'</h3><p class="said">'+escText(m.message)+'</p><small>'+escText([m.from?'from '+m.from:'from a guest',moment(m.at),m.build&&'build '+m.build,m.browser].filter(Boolean).join(' · '))+'</small></div><div class="row-knobs">'+
    knob('new','Mark as new')+knob('seen','Seen')+knob('done','Done')+'<button type="button" class="btn ghost small" data-mail="delete" data-id="'+m.id+'">Delete</button></div></article>';
}
const mailList=()=>mail===null?'<p class="none-yet">One moment...</p>':mail.length?'<div class="stack-list">'+mail.map(mailRow).join('')+'</div>'+(mail.length>=100?'<p class="fine">These are the newest 100.</p>':''):'<p class="none-yet">'+(box==='new'?'Nothing new. All quiet.':'Nothing here.')+'</p>';
async function readMail(){
  const want=box;mail=null;
  if($('#mail'))$('#mail').innerHTML=mailList();
  let r;
  try{r=await boss('admin.feedback',want?{state:want}:{})}
  catch(e){if(e.code!=='locked'&&want===box&&$('#mail'))$('#mail').innerHTML='<p class="wrong">'+escText(Api.why(e))+'</p>';return}
  if(want!==box)return;
  mail=r.feedback;if(want==='new'){data.counts.newFeedback=mail.length<100?mail.length:data.counts.newFeedback;drawMenu()}
  if($('#mail'))$('#mail').innerHTML=mailList();
}
PANELS.feedback={
  title:'Feedback',text:'Bug reports and ideas that players sent from the website.',
  html:()=>'<div class="pills" role="group" aria-label="Which messages">'+BOXES.map(([id,label])=>'<button type="button" class="pill" data-box="'+id+'" aria-current="'+(id===box)+'">'+label+'</button>').join('')+'</div><p class="fine first">These come from strangers. Never type a password or a code because a message asks for it.</p><div id="mail">'+mailList()+'</div>',
  ready(){readMail()}
};
document.addEventListener('click',e=>{
  const pick=e.target.closest('[data-box]'),b=e.target.closest('[data-mail]');
  if(pick){box=pick.dataset.box;refresh()}
  if(!b)return;
  press(b,async()=>{
    const id=Number(b.dataset.id),state=b.dataset.mail;
    if(state==='delete'){
      if(!await question('Delete this message?','<p>It is gone for good.</p>','Delete'))return;
      await boss('admin.feedback.delete',{id});
    }else await boss('admin.feedback.set',{id,state});
    await readMail();
    if(box!=='new'){await load();drawMenu()}
  });
});
