// Match Mix: find the pairs. Three sizes, alone against your own record or two players in turns. The record of the 4 × 4 board is
// where it always was (berbs.games.fewestTurns.memory), the other two are in the game's book.
function startPairs(key,on){
  const SIZES=[{id:'small',name:'4 × 4',cols:4,pairs:8},{id:'medium',name:'5 × 4',cols:5,pairs:10},{id:'large',name:'6 × 6',cols:6,pairs:18}],STORE='fewestTurns.memory',TEAM=Mini.TEAM;
  const GRAPES='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 22q4-14 16-14" fill="none" stroke="#3b7a2c" stroke-width="6" stroke-linecap="round"/><path d="M62 22q16-14 28 0-14 12-28 0Z" fill="#82f350" stroke="#1d3f12" stroke-width="3"/>'+[[32,36],[50,34],[68,36],[40,52],[60,52],[50,68]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#a94bff" stroke="#3a0f6e" stroke-width="4"/><circle cx="'+(x-4)+'" cy="'+(y-4)+'" r="3.4" fill="#f0d2ff"/>').join('')+'</svg>';
  const CONE='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#3a1406" stroke-width="5" stroke-linejoin="round"><path d="M43 12h14l20 64H23Z" fill="#ff8a2b"/><path d="M36.500 33 30.500 52h39l-6-19Z" fill="#fff4e0"/><path d="M13 76h74v13H13Z" fill="#e2661a"/></g></svg>';
  const drawn=(id,label,what='face')=>({html:'<canvas width="180" height="180" data-'+what+'="'+id+'"></canvas>',label});
  const FACES=[...['lander','blitz','snake','chess','stack','patrol','four','memory','tennis'].map(id=>({html:posterSVG(id),label:gameById(id).title})),
    drawn('duck','Berb'),drawn('love','Love duck'),drawn('rage','Rage duck'),drawn('star','Eye star'),drawn('shush','Shush'),drawn('pig','Pig'),drawn('pig','Real pig','photo'),{html:GRAPES,label:'Grapes'},{html:CONE,label:'Cone'}];
  const book=openBook('memory'),fingers=matchMedia('(pointer:coarse)').matches;
  let size=SIZES.find(s=>s.id===book.get('size',''))||SIZES[0],two=book.get('two',false)===true,deck=[],first=-1,busy=false,pairs=0,turns=0,timer=0,who=0,found=[0,0],cursor=0;
  stage.innerHTML='<div class="table-game memory"><div class="board-wing"><div class="table-mode"><div class="choose" id="pairSize" role="group" aria-label="Board">'+SIZES.map(s=>'<button type="button" data-size="'+s.id+'">'+s.name+'</button>').join('')+'</div><div class="choose" role="group" aria-label="Players"><button type="button" id="pairOne">1 player</button><button type="button" id="pairTwo">2 players</button></div></div>'+
    '<div class="score-strip"><div id="stripA"></div><div id="stripB"></div><div id="stripC"></div></div><div id="pairGrid" class="arc-panel"></div></div>'+
    '<aside class="arc-panel table-aside"><h3>Match Mix</h3><p id="pairHelp"></p><div class="goals" id="pairGoals"></div><div class="ruling" id="pairNote" role="status"></div><button type="button" class="primary" id="mixAgain">New game</button></aside></div>';
  const grid=$('#pairGrid'),note=$('#pairNote'),best=()=>size.id==='small'?Number(read(STORE,0))||0:book.low(size.id),medal=n=>size.id==='small'?Rules.medal('memory',n):0;
  function update(){
    const cell=(label,id,value,color='')=>label+' <b'+(id?' id="'+id+'"':'')+(color?' style="color:'+color+'"':'')+'>'+value+'</b>';
    $('#stripA').innerHTML=two?cell('Player 1','',found[0],TEAM[0]):cell('Pairs','pairsDone',pairs+' / '+size.pairs);$('#stripB').innerHTML=two?cell('Player 2','',found[1],TEAM[1]):cell('Turns','tries',turns);$('#stripC').innerHTML=two?cell('Left','',size.pairs-pairs):cell('Best','bestTries',best()||'—');
    $('#stripA').classList.toggle('turn',two&&who===0);$('#stripB').classList.toggle('turn',two&&who===1);stage.firstElementChild.style.setProperty('--turn',two?TEAM[who]:'var(--line)');
    $$('#pairSize button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===size.id)));$('#pairOne').setAttribute('aria-pressed',String(!two));$('#pairTwo').setAttribute('aria-pressed',String(two));
    $('#pairHelp').textContent=two?'Take turns. Whoever finds a pair goes again, and more pairs win.'+(fingers?'':' Player 1: WASD and Space. Player 2: arrow keys and Enter.'):'Flip two tiles at a time and match all '+size.pairs+' pairs in as few turns as you can.';
    $('#pairGoals').innerHTML=two||size.id!=='small'?'':Rules.MEDALS.memory.map((x,i)=>'<span class="'+(medal(best())>i?'got':'')+'"><i class="medal is-'+['bronze','silver','gold'][i]+'"></i>'+x+(i===2?' turns':'')+'</span>').join('');
  }
  function start(){
    clearTimeout(timer);busy=false;first=-1;pairs=turns=0;found=[0,0];cursor=0;
    // Every game picks other pictures.
    const faces=FACES.map((_,i)=>i);for(let i=faces.length-1;i>0;i--){const j=integer(i+1);[faces[i],faces[j]]=[faces[j],faces[i]]}
    deck=Array.from({length:size.pairs*2},(_,i)=>faces[i%size.pairs]);for(let i=deck.length-1;i>0;i--){const j=integer(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
    grid.style.setProperty('--cols',size.cols);stage.firstElementChild.dataset.size=size.id;
    grid.innerHTML=deck.map((v,i)=>'<button type="button" class="tile" data-pos="'+i+'" aria-label="Tile '+(i+1)+' face down" aria-pressed="false" style="--late:'+(i%size.cols+Math.floor(i/size.cols))*26+'ms"><span class="backplate">?</span><span class="frontplate">'+FACES[v].html+'</span></button>').join('');
    paint();note.textContent=two?'Player '+(who+1)+' begins.':'Pick your first tile.';$('#mixAgain').textContent='New game';update();
  }
  // The characters come as pictures that may still be loading.
  function paint(){
    let missing=false;
    for(const cv of grid.querySelectorAll('canvas:not(.done)')){const i=cv.dataset.photo&&People.photo(cv.dataset.photo),q=i?{image:i,x:0,y:0,w:i.naturalWidth,h:i.naturalHeight}:cv.dataset.face&&People.get(cv.dataset.face);if(!q){missing=true;continue}const c=cv.getContext('2d'),k=156/Math.max(q.w,q.h);c.drawImage(q.image,q.x,q.y,q.w,q.h,90-q.w*k/2,90-q.h*k/2,q.w*k,q.h*k);cv.classList.add('done')}
    if(missing)setTimeout(()=>{if(grid.isConnected)paint()},120);
  }
  function flip(i,show,matched=false){
    const el=grid.children[i];el.classList.toggle('revealed',show);el.classList.toggle('matched',matched);el.setAttribute('aria-pressed',String(show));
    el.setAttribute('aria-label','Tile '+(i+1)+(show?' '+FACES[deck[i]].label:' face down')+(matched?', matched':''));
    if(matched){el.setAttribute('aria-disabled','true');if(two)el.style.setProperty('--own',TEAM[who])}
  }
  function finish(){
    $('#mixAgain').textContent='Play again';book.add('plays');celebration(grid);tone([523,659,784,1047],.14);
    if(two){book.add('duels');const [a,b]=found;note.textContent=a===b?'A tie, '+a+' each!':'Player '+(a>b?1:2)+' wins '+Math.max(a,b)+' to '+Math.min(a,b)+'!';who=a>b?1:0;return}
    const old=best(),record=!old||turns<old,had=medal(old),now=medal(turns);if(record){if(size.id==='small')save(STORE,turns);else book.under(size.id,turns)}
    note.textContent=(turns===size.pairs?'Perfect memory! ':record?'New best! ':'All matched! ')+turns+' turns.'+(now>had?' That is '+['','bronze','silver','gold'][now]+'!':'');
  }
  on(grid,'click',e=>{
    const b=e.target.closest('button');if(!b||busy||b.classList.contains('revealed'))return;
    const i=Number(b.dataset.pos);cursor=i;flip(i,true);
    if(first<0){first=i;note.textContent='Find the other '+FACES[deck[i]].label+' tile.';tone([490]);return}
    const a=first;first=-1;turns++;
    if(deck[a]===deck[i]){
      pairs++;found[who]++;flip(a,true,true);flip(i,true,true);tone([660,880,1108]);
      note.textContent=two?'A pair! Player '+(who+1)+' goes again.':pick(['A perfect pair!','Double trouble.','You remembered!','Two of a kind!']);if(pairs===size.pairs)finish();
    }else{
      busy=true;tone([350,293]);note.textContent='Remember those two.';
      timer=setTimeout(()=>{busy=false;flip(i,false);flip(a,false);if(two)who=1-who;note.textContent=two?'Player '+(who+1)+', your turn.':'Pick two more tiles.';update()},two?1150:850);
    }
    update();
  });
  // Player 1 has WASD, player 2 the arrows. Alone, both work. Space and Enter flip the tile, as with any button.
  on(document,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const w={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[e.code],a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code],d=two?(who?a:w):w||a;if(!d)return;
    e.preventDefault();const rows=deck.length/size.cols,x=(cursor%size.cols+d[0]+size.cols)%size.cols,y=(Math.floor(cursor/size.cols)+d[1]+rows)%rows;if(grid.contains(document.activeElement))cursor=y*size.cols+x;grid.children[cursor].focus({preventScroll:true});
  });
  on($('#pairSize'),'click',e=>{const b=e.target.closest('button');if(!b)return;size=SIZES.find(s=>s.id===b.dataset.size);book.put('size',size.id);tone([523],.05);start()});
  const players=n=>{if(two===n)return;two=n;who=0;book.put('two',n);tone([523],.05);start()};
  $('#pairOne').onclick=()=>players(false);$('#pairTwo').onclick=()=>players(true);$('#mixAgain').onclick=()=>{tone([590,780]);start()};
  start();return ()=>clearTimeout(timer);
}
