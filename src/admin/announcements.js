// Announcements: write one, see it the way players will see it, plan it, end it, and look at the old ones.
const INKS=[['news','Blue','General news'],['update','Yellow','Coming updates and planned maintenance'],['urgent','Red','Urgent server problems'],['release','Green','New releases and finished maintenance'],['event','Purple','Special events']];
const ICON_NAMES={horn:'Horn',calendar:'Calendar',warn:'Warning',party:'Party',spark:'Spark',cone:'Roadwork',gear:'Gear',pad:'Game pad',screen:'Screen',check:'Check mark',sun:'Sun',moon:'Moon',grape:'Grapes'};
const NEWS_STATES=[['live','Up now'],['scheduled','Planned'],['draft','Drafts'],['expired','Past']];
const newsStateOf=n=>n.draft?'draft':Logic.newsState(n,now());

// What is in the form. It lives outside the page, so it survives a look at another tab and a locked dashboard.
const newPaper=()=>({id:randomId(),add:true,type:'news',icon:'',title:'',message:'',label:'',to:'',start:'',end:'',hide:true,was:null});
const openPaper=n=>({id:n.id,add:false,type:n.type,icon:n.icon||'',title:n.title||'',message:n.message,label:n.link?n.link.label:'',to:n.link?n.link.to:'',start:toField(n.publishAt),end:toField(n.expiresAt),hide:n.dismissible!==false,was:n});
let paper=newPaper(),allPast=false;
const paperUsed=()=>!!(paper.was||paper.title.trim()||paper.message.trim());
// Times that were not touched keep their seconds.
const startOf=p=>p.was&&p.start===toField(p.was.publishAt)?p.was.publishAt:fromField(p.start),endOf=p=>p.was&&p.end===toField(p.was.expiresAt)?p.was.expiresAt:fromField(p.end);
const asNews=p=>({id:p.id,type:p.type,icon:p.icon||undefined,title:p.title.trim(),message:p.message.trim(),publishAt:startOf(p),expiresAt:endOf(p),dismissible:p.hide,link:p.to.trim()?{label:p.label.trim(),to:p.to.trim()}:undefined});

const proof=()=>{
  const n=asNews(paper);if(!n.message)n.message='Your message shows up here.';
  return '<div class="news" data-type="'+n.type+'"><div class="news-in">'+newsLine(n)+'<div class="news-tools">'+(n.dismissible?'<button type="button" tabindex="-1" aria-hidden="true">'+icon('i-x')+'</button>':'')+'</div></div></div>';
};
function planned(){
  const from=startOf(paper),to=endOf(paper),late=from&&at(from)>now();
  return (late?'Goes up '+moment(from):paper.was&&!paper.was.draft?'Up since '+(moment(from)||'the beginning'):'Goes up right away')+(to?', ends '+moment(to):', stays until you end it')+'.'+(paper.type==='urgent'?' Red ones also show up in the middle of a game.':'');
}
const sendWord=()=>paper.was&&!paper.was.draft?'Save changes':at(startOf(paper))>now()?'Plan it':'Publish now';

function newsRow(n){
  const state=newsStateOf(n),knob=(what,label)=>'<button type="button" class="btn ghost small" data-news-do="'+what+'" data-id="'+escText(n.id)+'">'+label+'</button>';
  const times=state==='draft'?'Not on the website':state==='scheduled'?'Goes up '+moment(n.publishAt)+(n.expiresAt?', ends '+moment(n.expiresAt):''):state==='live'?(n.publishAt?'Up since '+moment(n.publishAt):'Up')+(n.expiresAt?', ends '+moment(n.expiresAt):', no end'):(n.publishAt?moment(n.publishAt)+' to ':'Until ')+moment(n.expiresAt);
  return '<article class="pane bulletin" data-type="'+n.type+'" data-row="'+escText(n.id)+'">'+newsIcon(n)+'<div><h3>'+titleHTML(n.title||Logic.NEWS[n.type].label)+'</h3><p>'+escText(n.message)+newsLink(n)+'</p><small>'+escText(times)+(n.dismissible===false?' · cannot be hidden':'')+'</small></div><div class="row-knobs">'+
    (state==='expired'?knob('again','Use again'):knob('edit','Edit'))+(state==='live'?knob('end','End now'):state==='scheduled'?knob('end','Back to drafts'):knob('delete','Delete'))+'</div></article>';
}
function newsLists(){
  if(!data.settings.ownNews)return '<section class="pane"><h2>Still from the file</h2><p>The website shows the '+count(FILE_NEWS.announcements.length,'announcement')+' of its own file, content/announcements.json. When you save your first one here, they come along, so nothing disappears. From then on only this list counts.</p><div class="btn-row"><button type="button" class="btn ghost" data-news-do="bring">Bring them in now</button></div></section>';
  return NEWS_STATES.map(([state,title])=>{
    // The ones that are up stand in the order in which the website shows them.
    const list=state==='live'?Logic.liveNews(data.news.filter(n=>!n.draft),now()):data.news.filter(n=>newsStateOf(n)===state).sort((a,b)=>state==='scheduled'?at(a.publishAt)-at(b.publishAt):state==='expired'?at(b.expiresAt)-at(a.expiresAt):0),some=state==='expired'&&!allPast?list.slice(0,10):list;
    if(!list.length)return state==='live'?'<section class="group"><h2>'+title+'</h2><p class="none-yet">Nothing. The bar is hidden on the website.</p></section>':'';
    return '<section class="group"><h2>'+title+' <small>'+list.length+'</small></h2>'+(state==='live'&&list.length>1?'<p class="fine first">Players see them one after the other, in this order: red, yellow, green, purple, blue. A red one stays until they move on.</p>':'')+'<div class="stack-list">'+some.map(newsRow).join('')+'</div>'+(some.length<list.length?'<div class="btn-row"><button type="button" class="btn ghost" data-news-do="all">Show all '+list.length+'</button></div>':'')+'</section>';
  }).join('');
}

// Only the lists, so whoever is writing the next announcement can go on writing.
const drawLists=()=>{const lists=$('#newsLists');if(lists)lists.innerHTML=newsLists();else refresh('news')};

PANELS.news={
  title:'Announcements',text:'The colored bar at the top of the website. It always says "Berb\'s Games", so nobody takes it for a real alarm.',
  html:()=>'<form class="pane paper" id="paper" novalidate><h2>'+(paper.add?'New announcement':'Change this announcement')+'</h2><div id="proof" class="proof" aria-label="Preview">'+proof()+'</div>'+
    '<fieldset class="field"><legend>Color</legend><div class="inks">'+INKS.map(([type,color,what])=>'<label data-type="'+type+'"><input type="radio" name="type" value="'+type+'"'+(type===paper.type?' checked':'')+'><span><b>'+color+'</b><small>'+what+'</small></span></label>').join('')+'</div></fieldset>'+
    '<fieldset class="field"><legend>Icon</legend><div class="icons"><label><input type="radio" name="icon" value=""'+(paper.icon?'':' checked')+'><span>Auto</span></label>'+Rules.NEWS_ICONS.map(i=>'<label title="'+ICON_NAMES[i]+'"><input type="radio" name="icon" value="'+i+'"'+(i===paper.icon?' checked':'')+' aria-label="'+ICON_NAMES[i]+'"><span>'+icon(i==='spark'?'spark':'i-'+i)+'</span></label>').join('')+'</div></fieldset>'+
    textField('title','Title <small class="soft">if you like</small>',paper.title,80)+'<label class="field"><span class="count" id="paperCount"></span>Message<textarea name="message" maxlength="400" rows="3">'+escText(paper.message)+'</textarea></label>'+
    '<div class="pair">'+textField('label','Link text <small class="soft">if you like</small>',paper.label,40,'placeholder="Read more"')+textField('to','Link goes to',paper.to,300,'placeholder="#/whats-new" list="places" spellcheck="false" autocapitalize="none"')+'<datalist id="places">'+['#/games','#/mini','#/whats-new','#/whats-new/announcements','#/profile','#/about/feedback'].map(p=>'<option value="'+p+'"></option>').join('')+'</datalist></div>'+
    '<div class="pair"><label class="field">Starts<input type="datetime-local" name="start" value="'+paper.start+'"><small>Empty means right away.</small></label><div class="field"><label>Ends<input type="datetime-local" name="end" value="'+paper.end+'"></label><small>Empty means never. <button type="button" class="undo" data-end="1">1 day</button> <button type="button" class="undo" data-end="7">1 week</button> <button type="button" class="undo" data-end="30">30 days</button></small></div></div>'+
    '<label class="tick"><input type="checkbox" name="hide"'+(paper.hide?' checked':'')+'><span>Players can hide it</span></label><p class="fine" id="planned" role="status"></p>'+WRONG+
    '<div class="btn-row"><button type="submit" class="btn go" id="paperGo"></button>'+(paper.was&&!paper.was.draft?'':'<button type="submit" class="btn ghost" name="how" value="draft">Save as draft</button>')+'<button type="button" class="btn ghost" id="paperClear">'+(paper.was?'Cancel':'Clear')+'</button></div></form><div class="stack" id="newsLists">'+newsLists()+'</div>',
  ready(){
    const form=$('#paper'),show=()=>{$('#proof').innerHTML=proof();$('#planned').textContent=planned()+' Times are your own ('+Intl.DateTimeFormat().resolvedOptions().timeZone+').';$('#paperGo').textContent=sendWord();$('#paperCount').textContent=paper.message.length+' / 400'};
    const readForm=()=>{const v=Object.fromEntries(new FormData(form));Object.assign(paper,{type:v.type,icon:v.icon,title:v.title,message:v.message.replace(/\s*\n\s*/g,' '),label:v.label,to:v.to,start:v.start,end:v.end,hide:v.hide==='on'})};
    show();
    form.oninput=()=>{readForm();show()};
    form.querySelectorAll('[data-end]').forEach(b=>{b.onclick=()=>{form.elements.end.value=toField(new Date((at(startOf(paper))||now())+b.dataset.end*864e5).toISOString());readForm();show()}});
    $('#paperClear').onclick=()=>{paper=newPaper();refresh()};
    onForm(form,async(v,button)=>{
      readForm();
      const n=asNews(paper),draft=!!button&&button.value==='draft';
      if(form.elements.start.validity.badInput||form.elements.end.validity.badInput)return 'One of the dates is not complete.';
      if(!n.message)return 'Write a message.';
      if(n.link&&!Logic.safeLink(n.link.to))return 'A link starts with https:// or goes to a page of this website, like #/games.';
      if(n.link&&!n.link.label)return 'Give the link a short text to click on.';
      if(!n.link&&paper.label.trim())return 'Where should the link go?';
      if(n.publishAt&&n.expiresAt&&at(n.expiresAt)<=at(n.publishAt))return 'It has to end after it starts.';
      if(!draft&&n.expiresAt&&at(n.expiresAt)<=now())return 'That end is already over. Pick a later one.';
      // "Right away" is written down as a real time, so the past announcements can say when it was up.
      if(!draft&&!n.publishAt)n.publishAt=new Date(now()-2000).toISOString();
      await takeOver();
      const r=await boss('admin.news.save',{add:paper.add,news:{...n,draft}});
      data.news=[r.news,...data.news.filter(x=>x.id!==r.news.id)];paper=newPaper();refresh('news');
      tell(draft?'Saved as a draft. Nobody sees it yet.':newsStateOf(r.news)==='scheduled'?'Planned. It goes up by itself.':'It is on the website. Players who are there right now see it within ten minutes.',5200);
    });
  }
};
// The website shows its own file until the dashboard is used for the first time. After that only the dashboard's list
// counts. So the file's announcements come along first, with the same ids: whoever hid one keeps it hidden.
async function takeOver(){
  if(data.settings.ownNews)return 0;
  const file=await fetch('content/announcements.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
  const r=await boss('admin.news.copy',{list:Logic.newerContent(FILE_NEWS,file).announcements});
  await load();return r.added;
}
const NEWS_DO={
  edit(n){paper=openPaper(n);refresh();scrollTo(0,0);$('#paper [name=message]').focus({preventScroll:true})},
  again(n){paper={...openPaper(n),id:randomId(),add:true,start:'',end:'',was:null};refresh();scrollTo(0,0)},
  async end(n){
    const r=await boss('admin.news.end',{id:n.id});
    // It ended right now, by the server's clock. This page may be a moment behind that and would still call it "up".
    if(!r.news.draft)skew=Math.max(skew,at(r.news.expiresAt)-Date.now());
    data.news=data.news.map(x=>x.id===n.id?r.news:x);drawLists();tell(r.news.draft?'It is a draft again. It will not go up.':'It is off the website.',3600);
  },
  async delete(n){
    if(!await question('Delete this announcement?','<p>'+escText(n.title||n.message)+'</p><p>It also disappears from the list of past announcements on the website.</p>','Delete'))return;
    await boss('admin.news.delete',{id:n.id});
    data.news=data.news.filter(x=>x.id!==n.id);if(paper.id===n.id){paper=newPaper();refresh('news')}else drawLists();tell('Deleted.');
  },
  async bring(){const added=await takeOver();drawLists();tell(count(added,'announcement')+' came along.',3600)},
  all(){allPast=true;drawLists()}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-news-do]');if(!b)return;
  press(b,async()=>NEWS_DO[b.dataset.newsDo](data.news.find(n=>n.id===b.dataset.id)));
});
