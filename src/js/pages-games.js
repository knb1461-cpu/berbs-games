// Home, All Games, Mini Games, Recently Played and Favorites.
// A page is {title, html(sub), ready(sub)}. ready runs once the HTML is on screen.
const VIEWS={};

// ---- Home
let spotAt=0;
const dailyMini=()=>Logic.dailyPick(shelf('mini').filter(Logic.canPlay),new Date());
// The dashboard can pick the featured games. Otherwise it is the big ones and the mini game of the day.
function spotGames(){
  const picked=site.settings.featured.map(gameById).filter(g=>g&&Logic.canPlay(g));
  return picked.length?picked:[...['wheelie','pool24z','tennis','drift','username'].map(gameById),dailyMini()].filter(g=>g&&Logic.canPlay(g));
}
function spotCard(g){
  const mini=g.shelf==='mini';
  return '<article class="spot-card" data-game="'+g.id+'"><div class="spot-art '+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</div><div class="spot-in">'+
    '<p class="spot-tag">'+(mini?'Mini game of the day':'Featured')+' '+statusChip(g)+'</p><h2>'+titleHTML(g.title)+'</h2>'+metaLine(g)+
    '<p class="spot-pitch">'+escText(g.pitch||g.blurb)+'</p>'+playButton(g,'Play now')+'</div></article>';
}
function spotHTML(){
  const list=spotGames();
  if(!list.length)return '';
  spotAt%=list.length;
  return '<div class="spot" id="spot" role="group" aria-label="Featured games" style="'+tint(list[spotAt])+'">'+spotCard(list[spotAt])+
    (list.length>1?'<div class="spot-dots">'+list.map((g,i)=>'<button type="button" data-spot="'+i+'" aria-label="Show '+escText(g.title)+'" aria-current="'+(i===spotAt)+'"><i></i></button>').join('')+'</div>':'')+'</div>';
}
function showSpot(i,by){
  const box=$('#spot'),list=spotGames();if(!box||!list.length)return;
  spotAt=(i+list.length)%list.length;
  const old=box.querySelector('.spot-card'),t=document.createElement('template');
  t.innerHTML=spotCard(list[spotAt]);t.content.firstElementChild.classList.add('swap');
  box.style.cssText=tint(list[spotAt]);old.replaceWith(t.content);
  box.querySelectorAll('[data-spot]').forEach((b,n)=>b.setAttribute('aria-current',String(n===spotAt)));
  if(by==='person')announce(list[spotAt].title);
}
function continueHTML(){
  const list=recent.filter(r=>{const g=gameById(r.id);return g&&Logic.canPlay(g)}).slice(0,4);
  if(!list.length)return '<div class="head">'+strip('Continue playing','#5df7ee')+'</div><p class="quiet pane">'+icon('i-recent')+'<span>Nothing here yet. Play something and it will wait for you right here.</span></p>';
  return '<div class="head">'+strip('Continue playing','#5df7ee')+more('#/recent','See everything you played')+'</div><div class="resumes">'+list.map(resumeStrip).join('')+'</div>';
}
function latestHTML(){
  return updates.slice(0,2).map(u=>'<a class="pane" href="#/whats-new/'+u.game+'"><span class="when">'+longDay(u.date)+'</span><h3>'+titleHTML(u.title)+'</h3><ul>'+
    [...u.added,...u.changed].slice(0,3).map(t=>'<li>'+escText(t)+'</li>').join('')+'</ul></a>').join('');
}
const longDay=s=>new Date(Logic.day(s)).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
VIEWS.home={
  title:'',
  html:()=>'<section class="hero"><div class="hero-mark"><span class="dangle" aria-hidden="true"><i></i></span><h1>'+wordmark(["Berb's",'Games'])+DRAWINGS.crown+
    ['','',''].map(()=>'<svg class="flare" viewBox="0 0 13 15" aria-hidden="true"><use href="#shine"/></svg>').join('')+'</h1>'+
    '<div class="talk"><button type="button" class="berb" data-berb aria-label="Poke Berb the duck">'+DRAWINGS.duck+'</button><p class="bubble" id="bubble">'+escText(hello())+'</p></div></div>'+spotHTML()+'</section>'+
    '<section class="block" id="continue" aria-label="Continue playing">'+continueHTML()+'</section>'+
    '<section class="block"><div class="head">'+strip('The big ones','#ffb02e')+more('#/games','All '+CATALOG.games.length+' games')+'</div><div class="shelf main n'+shelf('main').length+'">'+shelf('main').map(g=>gameCard(g)).join('')+'</div></section>'+
    '<section class="block"><div class="head">'+strip('Mini games')+'<p>Quick ones. Perfect for five minutes you do not have.</p>'+more('#/mini','Mini game page')+'</div><div class="shelf minis five">'+shelf('mini').map(g=>gameCard(g)).join('')+'</div></section>'+
    '<section class="block"><div class="head">'+strip('In the lab','#a46bff')+'<p>Not built yet, so there is nothing to press. The eye is watching the progress.</p></div><div class="tickets">'+shelf('lab').map(ticket).join('')+'</div></section>'+
    '<section class="block"><div class="head">'+strip('Fresh updates','#5df7ee')+more('#/whats-new','Full list')+'</div><div class="latest">'+latestHTML()+'</div></section>',
  ready(){
    // The yellow dot fills in 9 seconds; when it is full the next game shows. Hovering pauses the dot.
    const box=$('#spot');
    if(box)box.addEventListener('animationend',e=>{if(e.animationName==='fill')showSpot(spotAt+1)});
  }
};

// ---- All Games, with search and categories
let query='';
const categoryOf=sub=>CATALOG.categories.some(c=>c.id===sub)?sub:'all';
function resultsHTML(cat){
  const list=Logic.search(games,query,cat);
  if(!list.length)return emptyBox(query?'No game called "'+query.trim()+'"':'Nothing in here yet',query?'The duck looked everywhere. Even under the bread.':'Try another category.','<a class="btn go" href="#/games" data-clear-search>'+icon('i-grid')+'Show everything</a>',true);
  return '<div class="shelf pairs">'+list.map(g=>gameCard(g,'h2')).join('')+'</div>';
}
function drawResults(){
  const cat=categoryOf(pageSub),box=$('#results');if(!box)return;
  box.innerHTML=resultsHTML(cat);
  const n=Logic.search(games,query,cat).length;
  $('#pills').innerHTML=pillsHTML(cat);
  announce(n+(n===1?' game':' games')+(query.trim()?' for '+query.trim():''));
}
const pillsHTML=cat=>CATALOG.categories.map(c=>{
  const n=Logic.search(games,query,c.id).length;
  return '<a class="pill" href="#/games'+(c.id==='all'?'':'/'+c.id)+'" aria-current="'+(c.id===cat)+'">'+escText(c.label)+' <small>'+n+'</small></a>';
}).join('');
VIEWS.games={
  title:'All Games',
  html:sub=>pageTop(['All','Games'],'Everything on the site, including the things that are still just ideas.')+
    '<nav class="pills" id="pills" aria-label="Categories">'+pillsHTML(categoryOf(sub))+'</nav><section id="results" aria-label="Games">'+resultsHTML(categoryOf(sub))+'</section>'
};

// ---- Mini Games
VIEWS.mini={
  title:'Mini Games',
  html(){
    const g=dailyMini();
    return pageTop(['Mini','Games'],'Ten small games, and every one of them has a mode for two players on one keyboard. Your best scores are saved in this browser.','mint')+
      (g?'<section class="pane daily" data-game="'+g.id+'" style="'+tint(g)+'"><div class="'+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</div><div class="daily-in"><div><p class="when">Mini game of the day</p><h2>'+escText(g.title)+'</h2><p>'+escText(g.blurb)+(bestScore(g.id)?' Your best: '+bestScore(g.id)+'. '+medalTag(g.id):beaten(g.id)?' You beat '+beaten(g.id)+'.':' No record yet.')+'</p></div>'+playButton(g)+'</div></section>':'')+
      '<section class="shelf minis five" aria-label="Mini games">'+shelf('mini').map(x=>gameCard(x,'h2')).join('')+'</section>';
  }
};

// ---- Recently Played
VIEWS.recent={
  title:'Recently Played',
  html(){
    const list=recent.filter(r=>gameById(r.id));
    if(!list.length)return pageTop(['Recently','Played'])+emptyBox('Nothing played yet','Every game you open shows up here, newest first.','<a class="btn go" href="#/games">'+icon('i-grid')+'Pick a game</a>',true);
    return pageTop(['Recently','Played'],'Newest first. Taking a game off this list never touches its save.')+'<section class="history" aria-label="Recently played games">'+list.map(r=>{
      const g=gameById(r.id),best=bestLine(g.id);
      return '<article class="past pane" data-game="'+g.id+'" style="'+tint(g)+'"><div class="thumb '+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</div><div class="past-in"><h2 class="past-name">'+titleHTML(g.title)+'</h2><p>'+
        escText(cap(playedWhen(r)))+(r.n?' · Opened '+r.n+(r.n===1?' time':' times'):'')+(g.shelf==='mini'&&best?' · '+best:'')+'</p></div>'+playButton(g)+
        '<button type="button" class="knob" data-forget="'+g.id+'" aria-label="Take '+escText(g.title)+' off this list" title="Take off this list">'+icon('i-x')+'</button></article>';
    }).join('')+'</section>';
  }
};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function forgetRecent(id){
  recent=loadRecent().filter(r=>r.id!==id);save('recent',recent);tone([659,494],.074);
  announce(gameById(id).title+' removed from the list');refreshPage();
  const next=$('#view .past .knob')||$('#view .btn');if(next)next.focus({preventScroll:true});
}

// ---- Favorites
VIEWS.favorites={
  title:'Favorites',
  html(){
    const list=[...favorites].map(gameById).filter(Boolean);
    if(!list.length)return pageTop(['Your','Favorites'],'','pink')+emptyBox('No favorites yet','Tap the heart on a game to save it here.','<a class="btn go" href="#/games">See all games</a>');
    return pageTop(['Your','Favorites'],list.length===1?'One game. Very loyal.':list.length+' games you put a heart on.','pink')+'<section class="shelf pairs" aria-label="Favorite games">'+list.map(g=>gameCard(g,'h2')).join('')+'</section>';
  }
};
function toggleFavorite(id,button){
  favorites=loadFavorites();
  const add=!favorites.has(id),g=gameById(id);
  if(add)favorites.add(id);else favorites.delete(id);
  save('favorites',[...favorites]);
  if(!canSave)tell('Favorites will last until you close this page.');
  tone(add?[659,988,1319]:[659,494],.08);
  if(add&&button)pop(button);
  announce(g.title+(add?' added to favorites':' removed from favorites'));
  drawHearts();
  if(add&&button){button.classList.remove('pop');void button.offsetWidth;button.classList.add('pop')}
  if(page==='favorites'&&!add){
    refreshPage();
    const next=$('#view .heart')||$('#view .btn');if(next)next.focus({preventScroll:true});
  }
}
function drawHearts(){
  $$('[data-heart]').forEach(b=>{
    const on=favorites.has(b.dataset.heart);
    b.setAttribute('aria-pressed',String(on));b.title=on?'Remove from favorites':'Add to favorites';
  });
  drawMenus(page);
}
