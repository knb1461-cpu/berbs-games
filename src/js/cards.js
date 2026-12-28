// How a game looks in the menu: full card, small strip, lab ticket. Each function returns HTML.
const tint=g=>'--accent:'+g.accent+';--back:'+(g.back||'#3a1a78');
const tabName=id=>'berb-'+id;
const playAttrs=g=>'href="#'+g.launch.route+'" target="'+tabName(g.id)+'" data-play="'+g.id+'"';

const statusChip=g=>'<b class="status is-'+g.status+'">'+Logic.STATUS[g.status].label+'</b>';
function freshChip(g){
  const b=Logic.badge(g,lastPlayed(g.id),Date.now());
  return b?'<b class="fresh is-'+b.toLowerCase()+'">'+b+'</b>':'';
}

function heart(g){
  const on=favorites.has(g.id);
  return '<button type="button" class="heart" data-heart="'+g.id+'" aria-pressed="'+on+'" aria-label="Favorite '+escText(g.title)+'" title="'+(on?'Remove from favorites':'Add to favorites')+'">'+icon('like')+'</button>';
}

// A link only when the game can really start. Everything else is a switched-off button that says why.
function playButton(g,text){
  if(!Logic.canPlay(g)){
    const down=g.status==='maintenance',shut=!!g.launch&&g.access==='closed';
    return '<button type="button" class="btn go" disabled>'+icon(down||shut?'i-cone':'lock')+(down?'Under repair':shut?'Closed for now':'Coming soon')+'</button>';
  }
  if(membersOnly(g))return '<a class="btn go" href="'+accountLink()+'">'+icon('lock')+'Account needed<span class="sr"> for '+escText(g.title)+'</span></a>';
  const code=g.launch.needsCode;
  return '<a class="btn go" '+playAttrs(g)+'>'+icon(code?'lock':'start')+(text||(code?'Enter code':'Play'))+'<span class="sr"> '+(code?'for ':'')+escText(g.title)+', opens in a new tab</span></a>';
}

function metaLine(g){
  const bits=[];
  if(g.version)bits.push('v'+g.version);
  if(g.tagline)bits.push(g.tagline);
  if(g.working)bits.push('Working title');
  if(g.shelf==='mini'){const best=bestScore(g.id);if(best)bits.push('Best '+best)}
  if(!bits.length)bits.push('Not built yet');
  const pic=g.icon||(g.version?'':'i-cone');
  return '<p class="meta">'+(pic?icon(pic,pic==='spark'?'filled':''):'')+escText(bits.join(' · '))+'</p>';
}

// The first sentence is set in bold; the words themselves are untouched.
function sign(g){
  if(!g.notice)return '';
  const cut=g.notice.indexOf('. ')+1;
  return '<p class="sign"><span><strong>'+escText(g.notice.slice(0,cut))+'</strong>'+escText(g.notice.slice(cut))+'</span></p>';
}

function gameCard(g,h='h3'){
  const open=Logic.canPlay(g)&&!membersOnly(g),inside=cover(g);
  const art=open
    ?'<a class="'+coverClass(g)+'" '+playAttrs(g)+' tabindex="-1" aria-hidden="true">'+inside+'</a>'
    :'<div class="'+coverClass(g)+'" aria-hidden="true">'+inside+'</div>';
  return '<div class="cell"><article class="card" data-game="'+g.id+'" style="'+tint(g)+'">'+art+
    '<div class="chips">'+statusChip(g)+freshChip(g)+'</div>'+heart(g)+
    '<div class="info"><'+h+'>'+escText(g.title)+'</'+h+'>'+metaLine(g)+'<p class="desc">'+escText(g.blurb)+'</p>'+(g.note?'<p class="aside">'+escText(g.note)+'</p>':'')+playButton(g)+'</div></article>'+
    (g.status==='break'?sign(g):'')+'</div>';
}

function ticket(g){
  return '<article class="ticket" data-game="'+g.id+'" style="'+tint(g)+'"><div class="'+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</div>'+
    '<div class="ticket-in"><h3>'+escText(g.title)+'</h3><p>'+escText(g.blurb)+(g.working?' <small>(working title)</small>':'')+'</p>'+statusChip(g)+'</div>'+
    (g.page?'<a class="over" href="'+g.page+'" aria-label="More about '+escText(g.title)+'"></a>':'')+heart(g)+'</article>';
}

function resumeStrip(r){
  const g=gameById(r.id),best=g.shelf==='mini'?bestScore(g.id):'';
  return '<a class="resume" data-game="'+g.id+'" style="'+tint(g)+'" '+playAttrs(g)+'><span class="thumb '+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</span>'+
    '<span class="resume-in"><span class="sr">Keep playing </span><b>'+escText(g.title)+'</b><small>'+escText(playedWhen(r))+(best?' · Best '+best:'')+'</small><span class="sr">, opens in a new tab</span></span>'+
    '<span class="resume-go" aria-hidden="true">'+icon('start')+'</span></a>';
}

// Big page title in the site's lettering. The last word gets the second color.
function wordmark(words){
  return '<span class="wordmark" aria-hidden="true">'+words.map(w=>'<span data-label="'+escText(w)+'">'+escText(w)+'</span>').join(' ')+'</span><span class="sr">'+escText(words.join(' '))+'</span>';
}
const pageTop=(words,text,cls='')=>'<header class="page-top '+cls+'"><div><h1>'+wordmark(words)+'</h1>'+(text?'<p>'+text+'</p>':'')+'</div></header>';
const strip=(text,color)=>'<h2 class="strip"'+(color?' style="--tint:'+color+'"':'')+'>'+escText(text)+'</h2>';
const more=(href,text)=>'<a class="more" href="'+href+'">'+escText(text)+icon('i-next')+'</a>';
const emptyBox=(title,text,button,duck)=>'<div class="empty pane">'+(duck?DRAWINGS.duck:icon('pixelheart'))+'<h2>'+escText(title)+'</h2><p>'+escText(text)+'</p>'+button+'</div>';
