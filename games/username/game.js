// Roll a Username: the machine, the collection, the album and the duel. names.js has the odds.
// Saves: berbs.games.nameCollection, berbs.games.equippedName (both older than this version) and the book berbs.games.username.save.
const startRoll=(()=>{
  const {TIERS,FINISHES,PAGES}=Names;
  const BETA='Diddy';   // the code from the closed beta. The game is open now, but the code still does something
  const KEYS=[['KeyW','KeyA','KeyS','KeyD'],['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']];
  const GLYPHS='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  const good=v=>v&&typeof v.name==='string'&&/^[A-Za-z0-9_]{1,32}$/.test(v.name)&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<6;
  const number=n=>n.toLocaleString('en-US'),rare=v=>'1 in '+number(Names.oneIn(v)),tint=v=>'--rarity:'+TIERS[v.tier].color;
  // A name with its color and its finish. The glitch needs the text a second time.
  const styled=v=>'<span class="uname'+(v.fx?' fx-'+FINISHES[v.fx].id:'')+'" style="'+tint(v)+'" data-text="@'+v.name+'">@'+v.name+'</span>';
  const kind=v=>(v.fx?FINISHES[v.fx].name+' ':'')+TIERS[v.tier].name;

  // Turns random letters into the name, from left to right. The color climbs up to the tier, so a good roll shows early.
  // Returns a function that finishes it at once.
  function decode(box,v,time,done){
    const text='@'+v.name,start=performance.now();let raf=0,shown=-1,over=false;
    const end=()=>{if(over)return;over=true;cancelAnimationFrame(raf);box.innerHTML=styled(v);done()};
    const step=now=>{
      const p=Math.max(0,Math.min(1,(now-start)/time)),   // the first frame can be a moment older than the press
        n=Math.floor(p*text.length),t=Math.min(v.tier,Math.floor(p*6.4));
      if(n!==shown){shown=n;if(n%2===0)tone([300+n*28+t*60],.03,.011)}
      let s=text.slice(0,n);for(let i=n;i<text.length;i++)s+=i?GLYPHS[Math.floor(Math.random()*GLYPHS.length)]:'@';
      box.innerHTML='<span class="uname" style="--rarity:'+TIERS[t].color+'">'+s+'</span>';box.parentElement.style.setProperty('--rarity',TIERS[t].color);
      if(p<1)raf=requestAnimationFrame(step);else end();
    };
    if(prefersReduced.matches||time<60)end();else raf=requestAnimationFrame(step);
    return end;
  }
  const JINGLE=[[440],[440,554],[440,554,659],[523,659,784,1047],[392,523,659,784,1047,1319],[330,415,494,659,831,988,1319,1661]];
  function cheer(v){
    const n=Math.max(v.tier,v.fx?v.fx+1:0);tone(JINGLE[Math.min(5,n)],n>3?.12:.084);
    if(v.tier===5||v.fx===4)setTimeout(quack,520);
  }

  return (id,on)=>{
    const book=openBook('username'),has=k=>book.has(k);
    const raw=read('nameCollection',null),old=Array.isArray(raw)?raw.filter(good):[];
    let names=old.slice(0,Names.LIMIT).map(v=>({name:v.name,tier:v.tier,...(Number.isInteger(v.fx)&&v.fx>0&&v.fx<5?{fx:v.fx}:{})})),worn=read('equippedName','');if(!names.some(v=>v.name===worn))worn='';
    // Whoever has names but no book played the closed beta. They had the code, and their words are already found.
    if(old.length&&!book.count('rolls')&&!has('beta'))book.all(()=>{book.win('beta');for(const v of old)for(const w of Names.wordsIn(v.name))book.win(w)});
    let now=null,busy=false,auto=false,fast=book.get('fast',false)===true,stop=()=>{},timer=0,tab='names',sort=['new','rare','abc'].includes(book.get('sort'))?book.get('sort'):'new',last=[],sure='',waiting=null,gone=false,leaveDuel=null;
    const keepFrom=()=>{const k=book.get('keep','');return Number.isInteger(k)&&k>=2&&k<=5?k:0};

    stage.innerHTML='<div class="roll-game" id="rollGame"><div class="roll-solo" id="lobby"><section class="arc-panel roll-main"><div class="roll-top"><div class="choose" role="group" aria-label="Players"><button type="button" id="solo" aria-pressed="true">Solo</button><button type="button" id="pair" aria-pressed="false">2 players</button></div><p class="roll-worn">You are <strong id="equipped"></strong></p></div>'+
      '<div class="roll-hero" id="hero">'+picture('eye-star','','roll-eye')+'<div id="rarity"></div><strong id="nameResult" aria-live="polite"></strong><div id="oneIn"></div></div>'+
      '<div class="roll-luck"><div class="pips" id="pips" aria-hidden="true"></div><p id="luck"></p></div><p id="roundNote" role="status"></p>'+
      '<div class="roll-actions"><button type="button" class="primary" id="roll">Roll</button><button type="button" class="chip" id="keep">Keep it</button><button type="button" class="chip" id="auto" aria-pressed="false">Auto</button><button type="button" class="chip" id="fast">Fast</button></div>'+
      '<div class="roll-last" id="lastRolls" aria-label="Your last rolls"></div></section>'+
      '<aside class="arc-panel collection"><div class="choose" role="group" aria-label="What to show"><button type="button" data-tab="names">Names</button><button type="button" data-tab="album">Album</button><button type="button" data-tab="odds">Odds</button></div><div id="tabBox"></div></aside></div><div id="duelBox" hidden></div></div>';
    const hero=$('#hero'),result=$('#nameResult'),note=$('#roundNote'),button=$('#roll'),box=$('#tabBox');

    // ---- what is on the screen
    function luckLine(){
      const n=book.count('rolls')+1,s=Names.steady(has),k=Names.turbo(n),luck=s.luck*k,ten=(n-1)%10,best=book.get('dry4',0)|0;
      $('#pips').innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<ten?'on':'')+(i===9?' ten':'')+'"></i>').join('');
      $('#luck').innerHTML='<b>Luck x'+s.luck.toFixed(2)+'</b> '+(k>1?'and x'+k+' on this roll!':'· Lucky roll in '+(10-ten)+' · Super roll in '+(100-(n-1)%100));
      hero.dataset.turbo=k;button.textContent=k===10?'Super roll':k===2?'Lucky roll':'Roll';button.classList.toggle('is-lucky',k>1);
      return {luck,dry:[best,book.get('dry5',0)|0]};
    }
    function show(v){
      now=v;hero.style.setProperty('--rarity',v?TIERS[v.tier].color:'#8f6fd0');hero.dataset.tier=v?v.tier:'';hero.dataset.fx=v?v.fx||0:'';
      result.innerHTML=v?styled(v):'<span class="uname">@???</span>';$('#rarity').textContent=v?kind(v):'Ready';$('#oneIn').textContent=v?rare(v):'';keepButton();
    }
    const kept=v=>names.some(x=>x.name===v.name&&(x.fx||0)>=(v.fx||0));
    function keepButton(){const b=$('#keep'),done=now&&kept(now);b.disabled=busy||!now||done;b.textContent=done?'Kept':'Keep it'}
    function wornLine(){const v=names.find(x=>x.name===worn);$('#equipped').innerHTML=v?styled(v):'nobody yet'}
    function lastLine(){$('#lastRolls').innerHTML=!last.length?'<p>'+(matchMedia('(pointer:coarse)').matches?'Your last rolls show up here. Tap one to keep it.':'<kbd>Space</kbd> rolls, <kbd>K</kbd> keeps the name. Your last rolls show up here.')+'</p>':last.map((v,i)=>'<button type="button" data-last="'+i+'" style="'+tint(v)+'" title="'+kind(v)+', '+rare(v)+'" aria-label="'+v.name+', '+kind(v)+(kept(v)?', kept':'. Keep it')+'"><i></i>'+v.name+(kept(v)?' ✓':'')+'</button>').join('')}

    // ---- keeping names
    // Puts a name into the collection. Returns the name that had to make room for it, if any.
    function put(v){
      const at=names.findIndex(x=>x.name===v.name),entry={name:v.name,tier:v.tier,...(v.fx?{fx:v.fx}:{})};let out='';
      if(at>=0)names[at]=entry;
      else{if(names.length>=Names.LIMIT){const i=Names.spare(names,worn);out=names[i].name;names.splice(i,1)}names.unshift(entry)}
      if(!save('nameCollection',names))tell('Your browser is not saving, so names stay only until you close this page.');
      if(!worn){worn=v.name;save('equippedName',worn)}
      return out;
    }
    function keep(v,quiet){
      if(!v||kept(v))return false;
      const out=put(v);wornLine();if(!quiet)tone([784,1047]);
      note.textContent='@'+v.name+' is yours.'+(out?' Your list was full, so @'+out+' had to go.':'');
      keepButton();lastLine();if(tab==='names')refresh();return true;
    }

    // ---- rolling
    function roll(){
      if(gone||leaveDuel)return;
      if(busy){stop();return}              // a second press finishes the letters
      clearTimeout(timer);
      const {luck,dry}=luckLine(),v=Names.roll({luck,dry}),fresh=v.words.filter(w=>!has(w));
      busy=true;keepButton();$('#rarity').textContent='Rolling…';$('#oneIn').textContent='';hero.dataset.tier='';hero.dataset.fx='';hero.classList.add('is-rolling');note.textContent='';
      // It is counted and saved before it is shown. Closing the page in the middle loses nothing.
      book.all(()=>{
        book.add('rolls');book.add('t'+v.tier);if(v.fx)book.add(FINISHES[v.fx].id);for(const w of fresh)book.win(w);
        book.put('dry4',v.tier>=4?0:dry[0]+1);book.put('dry5',v.tier===5?0:dry[1]+1);
        if(book.beat('rarest',Names.oneIn(v)))book.put('rarest',v.name);
      });
      const from=keepFrom(),big=v.tier>=4||v.fx>=3;waiting=from&&(v.tier>=from||v.fx>=3)?v:null;
      stop=decode(result,v,fast?230:900+v.tier*90,()=>{
        if(gone)return;
        const showy=big&&!prefersReduced.matches,finish=()=>{
          if(gone)return;
          busy=false;hero.classList.remove('is-rolling');show(v);if(!showy)cheer(v);if(v.tier>=2||v.fx)celebration(result);
          last=[v,...last].slice(0,8);lastLine();
          const full=PAGES.filter(p=>fresh.some(w=>w.startsWith(p.id))&&Names.foundOn(p,has)===p.list.length);
          note.textContent=full.length?'Page full: '+full[0].name+'! Your luck goes up for good.':fresh.length?'New in the album: '+fresh.map(w=>w.slice(2)).join(' and ')+'.':v.helped?'You waited long enough. This one was guaranteed.':'';
          const safe=!!waiting;if(waiting)keep(waiting,true);waiting=null;
          luckLine();if(tab!=='names')refresh();
          if(auto&&big&&!safe)setAuto(false,'Auto stopped, so that this one does not get lost.');
          if(auto)timer=setTimeout(roll,(fast?120:750)+(big?900:0));
        };
        if(showy)bigShow(v,finish);else finish();
      });
    }
    // Legendary, Mythic and the two rarest finishes get the whole panel for themselves. Any key or click ends it.
    function bigShow(v,then){
      const el=document.createElement('div'),letters=[...('@'+v.name)];
      el.className='roll-show';el.dataset.tier=v.tier;el.style.cssText=tint(v)+';--n:'+letters.length;
      el.innerHTML='<i class="rays"></i>'+picture('eye-star','','show-eye')+'<b>'+kind(v)+'</b><strong>'+letters.map((c,i)=>'<span style="--i:'+i+'">'+c+'</span>').join('')+'</strong><small>'+rare(v)+'</small>';
      hero.parentElement.append(el);tone(v.tier===5?[196,185,175,165]:[262,247,233],.16,.03);
      const time=(v.tier===5?3400:2500)*(fast?.6:1);let over=false;
      const end=()=>{if(over)return;over=true;clearTimeout(timer);stop=()=>{};el.classList.add('is-gone');setTimeout(()=>el.remove(),260);then()};
      stop=end;el.onclick=end;timer=setTimeout(end,time);
      setTimeout(()=>{if(!over)tone(JINGLE[v.tier===5?5:4],.1,.04)},620);
    }
    function setAuto(value,why=''){
      auto=value;$('#auto').setAttribute('aria-pressed',String(auto));if(why)note.textContent=why;
      if(!auto&&!busy)clearTimeout(timer);else if(auto&&!busy)roll();
    }

    // ---- the panel on the right
    const TABS={
      names(){
        const list=[...names];if(sort==='rare')list.sort((a,b)=>Names.oneIn(b)-Names.oneIn(a)||a.name.length-b.name.length);if(sort==='abc')list.sort((a,b)=>a.name.localeCompare(b.name));
        return '<div class="count"><span id="nameCount">'+names.length+' / '+Names.LIMIT+'</span><div class="sorts" role="group" aria-label="Order">'+[['new','Newest'],['rare','Rarest'],['abc','A-Z']].map(([k,t])=>'<button type="button" data-sort="'+k+'" aria-pressed="'+(sort===k)+'">'+t+'</button>').join('')+'</div></div>'+
          '<div id="nameList">'+(list.length?list.map(v=>'<div class="name-row"><button type="button" data-equip="'+v.name+'" aria-pressed="'+(worn===v.name)+'">'+styled(v)+'<small>'+(worn===v.name?'You wear this · ':'')+kind(v)+' · '+rare(v)+'</small></button><button type="button" class="let-go" data-drop="'+v.name+'" aria-label="Let go of '+v.name+'">'+(sure===v.name?'Sure?':'×')+'</button></div>').join(''):'<p>Roll a name you like and keep it. Tap it here to wear it: it shows up in the launcher.</p>')+'</div>'+
          '<label class="keep-rule">Keep by itself <select id="keepRule">'+[[0,'nothing'],[2,'Rare and better'],[3,'Epic and better'],[4,'Legendary and better']].map(([v,t])=>'<option value="'+v+'"'+(keepFrom()===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
      },
      album(){
        const s=Names.steady(has);
        return '<div class="count"><span>'+s.words+' of '+Names.WORDS+' words</span><span>+'+Math.round((s.luck-1)*100)+' % luck</span></div><div class="album">'+PAGES.map(p=>{
          const n=Names.foundOn(p,has);return '<h4>'+p.name+' <small>'+n+' / '+p.list.length+(n===p.list.length?' · full!':'')+'</small></h4><p>'+p.list.map(w=>has(p.id+'-'+w.toLowerCase())?'<b>'+w+'</b>':'<i>'+'·'.repeat(w.length)+'</i>').join(' ')+'</p>';
        }).join('')+'</div><p class="collectionNote">Every new word: +0.5 % luck. Every full page: +10 %.'+(has('beta')?' You were in the beta: +10 %.':'')+'</p>'+(has('beta')?'':'<form class="code-box" id="codeBox"><input id="codeField" type="text" maxlength="50" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Got a beta code?" aria-label="Beta code"><button type="submit" class="chip">Use</button></form>');
      },
      odds(){
        const n=book.count('rolls'),s=Names.steady(has).luck,base=Names.odds(1),mine=Names.odds(s),fx=Names.finishOdds(1),fine=p=>p<=0?'never':p>.095?Math.round(p*100)+' %':'1 in '+number(Math.round(1/p));
        const dry=[book.get('dry4',0)|0,book.get('dry5',0)|0];
        return '<div class="count"><span>'+number(n)+(n===1?' roll':' rolls')+'</span><span>'+(book.best('rarest')?'Rarest: 1 in '+number(book.best('rarest')):'')+'</span></div><table class="odds"><thead><tr><th>Tier</th><th>Normal</th><th>Your luck</th><th>Got</th></tr></thead><tbody>'+
          TIERS.map((t,i)=>({t,i})).reverse().map(({t,i})=>'<tr style="--rarity:'+t.color+'"><td><b>'+t.name+'</b><small>'+t.like+'</small></td><td>'+fine(base[i])+'</td><td>'+fine(mine[i])+'</td><td>'+number(book.count('t'+i))+'</td></tr>').join('')+
          FINISHES.map((f,i)=>({f,i})).slice(1).reverse().map(({f,i})=>'<tr><td><span class="uname fx-'+f.id+'" data-text="'+f.name+'">'+f.name+'</span></td><td>'+fine(fx[i])+'</td><td>'+fine(Names.finishOdds(s)[i])+'</td><td>'+number(book.count(f.id))+'</td></tr>').join('')+'</tbody></table>'+
          '<p class="collectionNote">These are the real numbers the game uses. A Legendary comes within '+(Names.SURE[4]-dry[0])+(Names.SURE[4]-dry[0]===1?' roll':' rolls')+' at the latest, a Mythic within '+(Names.SURE[5]-dry[1])+'.</p>';
      }
    };
    function draw(){
      const list=$('#nameList'),at=list?list.scrollTop:0;box.innerHTML=TABS[tab]();const next=$('#nameList');if(next)next.scrollTop=at;
      stage.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
    }
    // Redrawn by the game itself, not because the player pressed something in it: then it waits while they type or choose.
    const refresh=()=>{const a=document.activeElement;if(!a||!box.contains(a)||!/INPUT|SELECT/.test(a.tagName))draw()};
    on(box,'click',e=>{
      const wear=e.target.closest('[data-equip]'),drop=e.target.closest('[data-drop]'),order=e.target.closest('[data-sort]');
      if(wear){worn=wear.dataset.equip;save('equippedName',worn);sure='';wornLine();tone([659,988]);draw();box.querySelector('[data-equip="'+worn+'"]').focus({preventScroll:true})}
      else if(order){sort=order.dataset.sort;book.put('sort',sort);draw();box.querySelector('[data-sort='+sort+']').focus({preventScroll:true})}
      else if(drop){
        const name=drop.dataset.drop;
        if(sure!==name){sure=name;draw();const b=box.querySelector('[data-drop="'+name+'"]');b.focus({preventScroll:true});setTimeout(()=>{if(sure===name&&!gone){sure='';draw()}},2600);return}
        sure='';names=names.filter(v=>v.name!==name);save('nameCollection',names);
        if(worn===name){worn='';save('equippedName','');wornLine()}
        tone([523,392]);keepButton();lastLine();draw();note.textContent='@'+name+' is free again.';
      }
    });
    on(box,'change',e=>{if(e.target.id==='keepRule'){book.put('keep',Number(e.target.value));tone([523,784],.06)}});
    on(box,'submit',e=>{
      e.preventDefault();const f=$('#codeField');
      if(f.value.trim()!==BETA){f.setAttribute('aria-invalid','true');f.select();note.textContent='That code does nothing.';tone([310,185],.1);return}
      book.win('beta');tone([493,740,988]);note.textContent='Welcome back, beta tester. 10 % more luck, for good.';draw();luckLine();
    });
    on(stage,'click',e=>{const t=e.target.closest('[data-tab]'),l=e.target.closest('[data-last]');if(t){tab=t.dataset.tab;draw()}else if(l){const v=last[+l.dataset.last];if(v&&!keep(v))note.textContent='You already have @'+v.name+'.'}});
    button.onclick=()=>{if(auto&&!busy)setAuto(false);roll()};
    hero.onclick=()=>roll();
    $('#keep').onclick=()=>keep(now);
    $('#auto').onclick=()=>setAuto(!auto);
    const showFast=()=>$('#fast').setAttribute('aria-pressed',String(fast));
    $('#fast').onclick=()=>{fast=!fast;book.put('fast',fast);showFast();tone([fast?880:440],.05)};
    on(document,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest&&e.target.closest('input,select'))return;
      if(leaveDuel){if(e.code==='Escape'&&!e.repeat)solo();return}
      if(e.repeat)return;
      if(e.code==='KeyK')keep(now);
      else if((e.code==='Space'||e.code==='Enter')&&(!e.target.closest('button')||e.target===button)){e.preventDefault();if(auto&&!busy)setAuto(false);roll()}
    });

    // ---- two players: best of five, the rarer name wins a round
    function duel(){
      setAuto(false);stop();clearTimeout(timer);const area=$('#duelBox'),touch=matchMedia('(pointer:coarse)').matches,ends=[null,null],timers=new Set();
      const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t};
      let score=[0,0],spare=[3,3],have=[null,null],busyOne=[false,false],phase='roll',round=1,best=null,wait=0;
      const cap=k=>'<kbd>'+k+'</kbd>',keys=i=>touch?'Tap here':(i?['↑','←','↓','→']:['W','A','S','D']).map(cap).join('');
      area.innerHTML='<div class="duel-head"><h3 id="duelTitle"></h3><p>The rarer name wins the round. First to three. Three re-rolls each for the whole match.</p></div><div class="duel">'+[0,1].map(i=>'<section class="arc-panel duel-side" data-p="'+i+'"><header><b>Player '+(i+1)+'</b><span class="wins" id="wins'+i+'"></span></header><div class="roll-hero" id="duelHero'+i+'"><div class="duel-kind" id="duelKind'+i+'"></div><strong id="duelName'+i+'"></strong><div id="duelIn'+i+'"></div></div><button type="button" class="primary" id="duelRoll'+i+'"></button></section>').join('')+'</div><div class="duel-wait"><i id="duelWait"></i></div><div class="roll-actions" id="duelActions"><button type="button" class="chip" id="duelSolo">Back to solo</button></div>';
      const say=t=>{$('#duelTitle').textContent=t};
      function sides(){
        for(const i of [0,1]){
          const v=have[i];$('#wins'+i).innerHTML=[0,1,2].map(n=>'<i class="'+(n<score[i]?'on':'')+'"></i>').join('');
          const b=$('#duelRoll'+i);b.disabled=phase!=='roll'||busyOne[i]||!!v&&!spare[i];
          b.innerHTML=v?'Re-roll <small>'+spare[i]+' left</small>':'Roll '+(touch?'':'<small>'+keys(i)+'</small>');
          if(!v&&!busyOne[i]){$('#duelName'+i).innerHTML='<span class="uname">@???</span>';$('#duelKind'+i).textContent='';$('#duelIn'+i).textContent='';$('#duelHero'+i).style.setProperty('--rarity','#8f6fd0');$('#duelHero'+i).dataset.tier='';$('#duelHero'+i).dataset.fx=''}
        }
      }
      function fresh(){phase='roll';have=[null,null];say('Round '+round+(score[0]===2&&score[1]===2?', the last one':''));sides()}
      function press(i){
        if(phase!=='roll'||busyOne[i]||have[i]&&!spare[i])return;
        if(have[i])spare[i]--;
        clearTimeout(wait);$('#duelWait').className='';have[i]=null;busyOne[i]=true;$('#duelKind'+i).textContent='Rolling…';$('#duelIn'+i).textContent='';sides();
        const v=Names.roll();ends[i]=decode($('#duelName'+i),v,800+v.tier*80,()=>{
          if(!leaveDuel)return;
          busyOne[i]=false;have[i]=v;$('#duelKind'+i).textContent=kind(v);$('#duelIn'+i).textContent=rare(v);const h=$('#duelHero'+i);h.style.setProperty('--rarity',TIERS[v.tier].color);h.dataset.tier=v.tier;h.dataset.fx=v.fx||0;
          if(!best||Names.versus(v,best)>0)best=v;cheer(v);if(v.tier>2)celebration(h);sides();
          if(have[0]&&have[1])settle();
        });
      }
      // Both have a name. Whoever wants to re-roll has three seconds for it.
      function settle(){
        const can=spare[0]||spare[1];if(can){const w=$('#duelWait');w.className='';void w.offsetWidth;w.className='is-on';say('Re-roll? Now or never.')}
        wait=later(count,can?3000:900);
      }
      function count(){
        if(phase!=='roll'||busyOne[0]||busyOne[1]||!have[0]||!have[1])return;
        phase='next';$('#duelWait').className='';const r=Names.versus(have[0],have[1]);sides();
        if(!r){say('A tie. Nobody gets this one.');tone([392,392],.1);later(fresh,1700);return}
        const w=r>0?0:1;score[w]++;round++;sides();area.querySelectorAll('.duel-side').forEach((el,i)=>el.classList.toggle('is-winner',i===w));tone([523,659,784],.1);
        const tight=Names.oneIn(have[0])===Names.oneIn(have[1]);
        if(score[w]<3){say('Player '+(w+1)+' takes it'+(tight?': the shorter name wins':'')+'.');later(()=>{area.querySelectorAll('.is-winner').forEach(el=>el.classList.remove('is-winner'));fresh()},2100);return}
        phase='over';book.add('duels');say('Player '+(w+1)+' wins '+score[w]+' : '+score[1-w]+'!');tone([523,659,784,1047],.12);celebration($('#duelTitle'));
        $('#duelActions').innerHTML='<button type="button" class="primary" id="duelAgain">Rematch</button>'+(best&&!kept(best)?'<button type="button" class="chip" id="duelKeep">Keep '+styled(best)+'</button>':'')+'<button type="button" class="chip" id="duelSolo">Back to solo</button>';
        actions();$('#duelAgain').focus({preventScroll:true});
      }
      function actions(){
        $('#duelSolo').onclick=solo;
        if($('#duelAgain'))$('#duelAgain').onclick=()=>{leaveDuel();duel()};
        if($('#duelKeep'))$('#duelKeep').onclick=e=>{keep(best);e.currentTarget.disabled=true;e.currentTarget.textContent='Kept'};
      }
      const off=new AbortController(),listen=(el,type,f)=>el.addEventListener(type,f,{signal:off.signal});
      listen(document,'keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const i=KEYS.findIndex(k=>k.includes(e.code));if(i<0)return;e.preventDefault();if(!e.repeat)press(i)});
      for(const i of [0,1])listen($('#duelRoll'+i),'click',()=>press(i));
      leaveDuel=()=>{leaveDuel=null;off.abort();for(const t of timers)clearTimeout(t);for(const f of ends)if(f)f();area.replaceChildren()};
      $('#lobby').hidden=true;area.hidden=false;actions();fresh();$('#gameName').focus({preventScroll:true});
    }
    function solo(){if(!leaveDuel)return;leaveDuel();$('#duelBox').hidden=true;$('#lobby').hidden=false;keepButton();draw();button.focus({preventScroll:true})}
    $('#pair').onclick=duel;

    show(null);wornLine();lastLine();showFast();luckLine();draw();
    note.textContent=has('beta')&&!book.count('rolls')&&old.length?'No code needed any more. You were in the beta, so you get 10 % more luck.':'Press Roll. Every name is new.';
    button.focus({preventScroll:true});
    return ()=>{gone=true;clearTimeout(timer);if(leaveDuel)leaveDuel();if(waiting&&!kept(waiting))put(waiting);if(busy)stop()};
  };
})();
