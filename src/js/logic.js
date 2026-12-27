// Decisions only: no page, no storage, no clock of its own. tools/check.cjs tests every function here.
const Logic=(()=>{
  const DAY=864e5;

  // The five statuses a card can show. "break" means development break.
  const STATUS={
    playable:{label:'Playable',says:'Ready to play'},
    beta:{label:'Beta',says:'Playable, still being worked on'},
    soon:{label:'Coming soon',says:'Not built yet'},
    maintenance:{label:'Maintenance',says:'Down for repairs'},
    break:{label:'Development break',says:'Updates are paused'}
  };

  // A Play button exists only when there is something to launch AND the status allows it.
  function canPlay(game){
    return !!(game&&game.launch&&game.launch.route)&&['playable','beta','break'].includes(game.status);
  }

  // Lets content/announcements.json change a status (for example to maintenance) without a new build.
  // It can never invent a playable game: that still needs something to launch.
  function applyStatus(games,overrides){
    const map=overrides&&typeof overrides==='object'?overrides:{};
    return games.map(g=>{
      const next=Object.prototype.hasOwnProperty.call(map,g.id)?map[g.id]:null;
      if(!next||!Object.prototype.hasOwnProperty.call(STATUS,next)||next===g.status)return g;
      if(!g.launch&&next!=='soon'&&next!=='maintenance')return g;
      return {...g,status:next};
    });
  }

  const day=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]).getTime():NaN};

  // UPDATED: changed since this player last opened it. The badge goes away once they play it.
  // NEW: marked "fresh" in games.json, out for less than 45 days, and never opened here.
  function badge(game,lastPlayed,now){
    if(!canPlay(game))return '';
    const out=day(game.released),changed=day(game.updated);
    const within=(t,days)=>now>=t&&now-t<days*DAY;
    if(changed>out&&!(lastPlayed>=changed)&&within(changed,45))return 'Updated';
    return game.fresh&&!(lastPlayed>0)&&within(out,45)?'New':'';
  }

  // ---- announcements
  const NEWS={
    news:{label:'News',icon:'horn',rank:4},
    update:{label:'Update',icon:'calendar',rank:1},
    urgent:{label:'Server issue',icon:'warn',rank:0},
    release:{label:'New release',icon:'party',rank:2},
    event:{label:'Event',icon:'spark',rank:3}
  };
  const time=s=>{const t=Date.parse(s);return Number.isFinite(t)?t:null};
  function validNews(n){
    return !!n&&typeof n==='object'&&typeof n.id==='string'&&/^[\w.-]{1,80}$/.test(n.id)&&
      Object.prototype.hasOwnProperty.call(NEWS,n.type)&&typeof n.message==='string'&&n.message.trim().length>0&&
      (n.publishAt==null||time(n.publishAt)!==null)&&(n.expiresAt==null||time(n.expiresAt)!==null);
  }
  function newsState(n,now){
    const from=n.publishAt==null?-Infinity:time(n.publishAt),to=n.expiresAt==null?Infinity:time(n.expiresAt);
    return now<from?'scheduled':now>=to?'expired':'live';
  }
  // Most serious first, then newest. Hiding only works on announcements that allow it.
  function liveNews(list,now,hidden){
    const gone=new Set(hidden||[]);
    return list.filter(validNews).filter(n=>newsState(n,now)==='live'&&!(n.dismissible!==false&&gone.has(n.id)))
      .sort((a,b)=>NEWS[a.type].rank-NEWS[b.type].rank||(time(b.publishAt)||0)-(time(a.publishAt)||0));
  }
  const pastNews=(list,now)=>list.filter(validNews).filter(n=>newsState(n,now)==='expired').sort((a,b)=>time(b.expiresAt)-time(a.expiresAt));

  // The copy built into the page is the backup. A fetched file wins unless its date says it is older.
  function newerContent(builtIn,fetched){
    if(!fetched||typeof fetched!=='object'||!Array.isArray(fetched.announcements))return builtIn;
    const a=time(builtIn.updated)||0,b=time(fetched.updated);
    return b===null||b>=a?{updated:fetched.updated,announcements:fetched.announcements.filter(validNews),gameStatus:fetched.gameStatus||{}}:builtIn;
  }
  // Links in announcements may go to pages of this site or to normal web addresses, never to scripts.
  const safeLink=to=>typeof to==='string'&&(/^#[\w/-]*$/.test(to)||/^https:\/\/[^\s"'<>]+$/.test(to));

  // ---- finding games
  const plain=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function inCategory(game,cat){
    if(!cat||cat==='all')return true;
    if(cat==='ready')return canPlay(game);
    if(cat==='soon')return game.status==='soon';
    return (game.categories||[]).includes(cat);
  }
  function search(games,query,cat){
    const words=plain(query||'').split(' ').filter(Boolean);
    return games.filter(g=>inCategory(g,cat)).map((g,i)=>{
      const title=plain(g.title),rest=plain([g.tagline,g.blurb,g.pitch,STATUS[g.status].label,...(g.find||[])].filter(Boolean).join(' '));
      let score=0;
      for(const w of words){
        if(title.startsWith(w))score+=12;
        else if(title.split(' ').some(t=>t.startsWith(w)))score+=9;
        else if(title.includes(w))score+=5;
        else if(rest.split(' ').some(t=>t.startsWith(w)))score+=3;
        else return null;
      }
      return {g,score,i};
    }).filter(Boolean).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.g);
  }

  // One mini game is picked per calendar day, the same one for everybody.
  function dailyPick(list,date){
    if(!list.length)return null;
    const n=Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY);
    return list[(n*7+3)%list.length];
  }

  // ---- recently played
  const goodRecent=r=>!!r&&typeof r==='object'&&typeof r.id==='string'&&Number.isFinite(r.at)&&r.at>=0;
  function cleanRecent(list,ids){
    const seen=new Set();
    return (Array.isArray(list)?list:[]).filter(r=>goodRecent(r)&&ids.has(r.id)&&!seen.has(r.id)&&seen.add(r.id));
  }
  function addRecent(list,id,now){
    const old=list.find(r=>r.id===id);
    return [{id,at:now,n:(old&&Number.isInteger(old.n)?old.n:0)+1},...list.filter(r=>r.id!==id)].slice(0,40);
  }
  function ago(then,now){
    const s=Math.max(0,Math.round((now-then)/1000));
    if(s<60)return 'just now';
    const step=(n,unit)=>n+' '+unit+(n===1?'':'s')+' ago';
    if(s<3600)return step(Math.floor(s/60),'minute');
    if(s<86400)return step(Math.floor(s/3600),'hour');
    const d=Math.floor(s/86400);
    if(d===1)return 'yesterday';
    if(d<30)return step(d,'day');
    if(d<365)return step(Math.floor(d/30),'month');
    return step(Math.floor(d/365),'year');
  }

  // ---- save backups: only keys that belong to this site, only plain text values
  const SAVE_KEYS=['sfwl.save.2','sfwl.ranks','sfwl.bump.v1','wheelie-rush.bay.v1','portAzure.save.v3','portAzure.save.v3.backup'];
  const SAVE_PREFIXES=['berbs.games.','sfwl.vault.'];
  const ownsKey=k=>typeof k==='string'&&k.length<200&&(SAVE_KEYS.includes(k)||SAVE_PREFIXES.some(p=>k.startsWith(p)&&k.length>p.length));
  function readBackup(text){
    let data;try{data=JSON.parse(text)}catch{throw Error("That file isn't a Berb's Games backup.")}
    if(!data||data.app!=='berbs-games'||data.kind!=='save-backup'||!data.items||typeof data.items!=='object'||Array.isArray(data.items))throw Error("That file isn't a Berb's Games backup.");
    if(data.version!==1)throw Error('That backup was made by a newer version of the site.');
    const items={};
    for(const [k,v] of Object.entries(data.items)){
      if(!ownsKey(k)||typeof v!=='string')continue;
      try{JSON.parse(v)}catch{throw Error('That backup is damaged, so nothing was changed.')}
      items[k]=v;
    }
    if(!Object.keys(items).length)throw Error('That backup has no saves in it.');
    return {createdAt:time(data.createdAt),items};
  }

  return {STATUS,NEWS,canPlay,applyStatus,badge,validNews,newsState,liveNews,pastNews,newerContent,safeLink,plain,inCategory,search,dailyPick,cleanRecent,addRecent,ago,SAVE_KEYS,SAVE_PREFIXES,ownsKey,readBackup,day};
})();
