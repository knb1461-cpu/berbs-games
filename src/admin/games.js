// Games: what the badge says, who may play, and a short note on the card.
const ACCESS=[['everyone','Everyone'],['accounts','With account'],['closed','Nobody']];
const gameRow=id=>data.games.find(r=>r.game===id)||{game:id,status:'',access:'everyone',note:''};
// How a game looks on the website right now: the page's own data, the announcement file, and the dashboard on top.
const shownGames=()=>Logic.mixGames(CATALOG.games,FILE_NEWS.gameStatus,data.games);

function gameForm(g){
  const r=gameRow(g.id),shown=shownGames().find(x=>x.id===g.id);
  return '<form class="pane game-row" data-game="'+g.id+'" novalidate><div class="game-name"><b>'+escText(g.title)+'</b><span class="status is-'+shown.status+'">'+Logic.STATUS[shown.status].label+'</span>'+(shown.access&&shown.access!=='everyone'?'<small class="warn">'+(shown.access==='closed'?'Closed':'Accounts only')+'</small>':'')+'</div>'+
    (g.launch?'<label class="field">Status<select name="status">'+option('','As built',r.status)+Object.entries(Logic.STATUS).map(([id,s])=>option(id,s.label,r.status)).join('')+'</select></label><label class="field">Who can play<select name="access">'+ACCESS.map(([id,label])=>option(id,label,r.access)).join('')+'</select></label>':'')+
    textField('note','Note on the card',r.note,140,'placeholder="'+(g.launch?'Back on Friday':'Work starts in spring')+'"')+'<button type="submit" class="btn go small">Save</button>'+WRONG+'</form>';
}
PANELS.games={
  title:'Games',text:'Put a game into maintenance, open a beta for players with an account only, or close it for a while.',
  html(){
    const groups=[['Big games',g=>g.shelf==='main'&&g.launch],['Mini games',g=>g.shelf==='mini'],['Not built yet',g=>!g.launch]];
    return '<section class="pane told-box"><p><b>Good to know:</b> this changes the badge and takes the Play button away. The code of a game stays readable in the website\'s files, so do not use it to keep something secret. Saves are never touched, and somebody who is already playing can finish. "As built" means the status that is written in the website\'s own files.</p></section>'+
      groups.map(([title,fits])=>'<section class="group"><h2>'+title+'</h2><div class="stack-list">'+CATALOG.games.filter(fits).map(gameForm).join('')+'</div></section>').join('');
  },
  ready(){$$('.game-row').forEach(readyGame)}
};
// The button of a row wakes up when something in the row is different from what is stored.
function readyGame(form){
  const button=form.querySelector('[type=submit]'),values=()=>JSON.stringify([...new FormData(form)]),start=values(),check=()=>{button.disabled=values()===start};
  check();form.oninput=check;
  onForm(form,async v=>{
    const r=await boss('admin.game.set',{game:form.dataset.game,status:v.status||'',access:v.access||'everyone',note:v.note});
    data.games=[...data.games.filter(x=>x.game!==r.game.game),r.game];
    // Only this row is drawn again, so half-made changes in other rows stay.
    const fresh=document.createElement('template');fresh.innerHTML=gameForm(CATALOG.games.find(g=>g.id===r.game.game));
    const next=fresh.content.firstElementChild;form.replaceWith(next);readyGame(next);tell(gameName(r.game.game)+' is updated.');
  });
}
