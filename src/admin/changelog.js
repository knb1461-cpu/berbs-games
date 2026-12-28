// The changelog: what "What's New" on the website shows. The entries that are built into the page can be changed as
// well; the dashboard then keeps its own copy, and deleting the copy brings the original back.
const LINES=[['added','Added'],['changed','Changed'],['fixed','Fixed'],['known','Known problems']];
const today=()=>dateStamp(new Date(now()));
const newEntry=()=>({id:randomId(),add:true,game:'site',title:'',version:'',build:'',date:today(),added:'',changed:'',fixed:'',known:'',old:false});
let entry=null;
const entryUsed=()=>!!entry&&(entry.old||!!entry.title.trim()||LINES.some(([k])=>entry[k].trim()));
const allGames=new Set(CATALOG.games.map(g=>g.id));
const builtIn=id=>UPDATES.updates.some(u=>u.id===id),ownEntry=id=>data.updates.some(u=>u.id===id);

function entryRow(u){
  const mine=ownEntry(u.id),knob=(what,label)=>'<button type="button" class="btn ghost small" data-log-do="'+what+'" data-id="'+escText(u.id)+'">'+label+'</button>';
  return '<article class="pane entry" data-row="'+escText(u.id)+'"><div><h3>'+escText(u.title)+'</h3><p>'+escText([gameName(u.game),u.version&&'version '+u.version,u.build&&'build '+u.build,u.date].filter(Boolean).join(' · '))+'</p><small>'+escText(LINES.filter(([k])=>u[k].length).map(([k,label])=>u[k].length+' '+label.toLowerCase()).join(', '))+(mine&&builtIn(u.id)?' · changed here':mine?'':' · built into the website')+'</small></div><div class="row-knobs">'+
    knob('edit','Edit')+(mine?knob('delete',builtIn(u.id)?'Back to the original':'Delete'):'')+'</div></article>';
}
const entryRows=()=>Logic.mixUpdates(UPDATES.updates,data.updates,allGames).map(entryRow).join('');
PANELS.changelog={
  title:'Changelog',text:'What changed, with date and build number. Players see it under "What\'s New".',
  html(){
    entry=entry||newEntry();
    return '<form class="pane paper" id="entry" novalidate><h2>'+(entry.old?'Change this entry':'New entry')+'</h2><div class="pair"><label class="field">About<select name="game">'+[['site','Website'],['launcher','Launcher'],...CATALOG.games.map(g=>[g.id,g.title])].map(([id,label])=>option(id,label,entry.game)).join('')+'</select></label><label class="field">Date<input type="date" name="date" value="'+entry.date+'"></label></div>'+
      textField('title','Title',entry.title,100)+'<div class="pair">'+textField('version','Version',entry.version,20,'placeholder="1.0 beta"','New things start as a beta.')+textField('build','Build number',entry.build,30,'placeholder="'+today().replace(/-/g,'.')+'.1"')+'</div>'+
      '<div class="pair lines">'+LINES.map(([k,label])=>'<label class="field">'+label+'<textarea name="'+k+'" rows="4">'+escText(entry[k])+'</textarea></label>').join('')+'</div><p class="fine">One line for each thing.</p>'+WRONG+
      '<div class="btn-row"><button type="submit" class="btn go">'+(entry.old?'Save changes':'Publish')+'</button><button type="button" class="btn ghost" id="entryClear">'+(entry.old?'Cancel':'Clear')+'</button></div></form>'+
      '<section class="group"><h2>All entries</h2><div class="stack-list" id="entries">'+entryRows()+'</div></section>';
  },
  ready(){
    const form=$('#entry'),take=()=>Object.assign(entry,Object.fromEntries(new FormData(form)));
    form.oninput=take;
    $('#entryClear').onclick=()=>{entry=newEntry();refresh()};
    onForm(form,async()=>{
      take();
      const lines=k=>entry[k].split('\n').map(s=>s.trim()).filter(Boolean),update={id:entry.id,game:entry.game,title:entry.title.trim(),version:entry.version.trim(),build:entry.build.trim(),date:entry.date};
      for(const [k] of LINES)update[k]=lines(k);
      if(!update.title)return 'Give it a title.';
      if(!update.date)return 'Pick a date.';
      if(!LINES.some(([k])=>update[k].length))return 'Write at least one line about what changed.';
      if(LINES.some(([k])=>update[k].length>40||update[k].some(t=>t.length>300)))return 'Use 40 lines at most, each with 300 characters at most.';
      const r=await boss('admin.update.save',{add:entry.add,update}),old=entry.old;
      data.updates=[r.update,...data.updates.filter(u=>u.id!==r.update.id)];entry=newEntry();refresh('changelog');tell(old?'Saved.':'It is on the website.',3200);
    });
  }
};
const LOG_DO={
  edit(id){
    const u=Logic.mixUpdates(UPDATES.updates,data.updates,allGames).find(u=>u.id===id);
    // An entry that is built into the page gets a copy with the same id, and the copy wins on the website.
    entry={id,add:!ownEntry(id),old:true,game:u.game,title:u.title,version:u.version,build:u.build,date:u.date,...Object.fromEntries(LINES.map(([k])=>[k,u[k].join('\n')]))};
    refresh();scrollTo(0,0);$('#entry [name=title]').focus({preventScroll:true});
  },
  async delete(id){
    const u=data.updates.find(u=>u.id===id);
    if(!await question(builtIn(id)?'Back to the original?':'Delete this entry?','<p>'+escText(u.title)+'</p>'+(builtIn(id)?'<p>Your changes go away, and the website shows its built-in text again.</p>':''),builtIn(id)?'Bring it back':'Delete'))return;
    await boss('admin.update.delete',{id});
    data.updates=data.updates.filter(u=>u.id!==id);if(entry.id===id){entry=newEntry();refresh('changelog')}else if($('#entries'))$('#entries').innerHTML=entryRows();tell(builtIn(id)?'The original is back.':'Deleted.');
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-log-do]');if(b)press(b,async()=>LOG_DO[b.dataset.logDo](b.dataset.id));
});
