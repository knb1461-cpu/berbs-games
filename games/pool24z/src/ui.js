// Everything on top of the picture: menus, the edge of the screen while playing, questions, messages, captions.
// It shows what the game tells it and passes on what people press. It decides nothing itself.
import {h,put,icon,logo,wordmark,preview} from './dom.js';
import {GAME,MODES,RIVALS,CHALLENGES,ITEMS,CHANGES,START,PAY} from './data.js';
import {palette} from './view.js';
import {clamp} from './math.js';
import {Loader} from './loading.js';
import {EVENTS,LEVELS,BACK} from './chaos/config.js';
import {label} from './keys.js';

const fmt=n=>Math.round(n).toLocaleString('en-US'),SVG='http://www.w3.org/2000/svg';
export const coins=(n,cls='')=>h('span',{class:'coins '+cls},icon('coin'),h('b',{},typeof n==='string'?n:fmt(n)));
export const button=(text,act,o={})=>h('button',{type:'button',...o,class:'btn '+(o.class||''),onclick:act},o.icon?icon(o.icon):null,h('span',{},text));
export const chip=(id,o={})=>h('i',{class:'chip'+(id>8?' stripe':'')+(o.off?' off':'')+(o.on?' on':''),css:`--c:${palette('classic')[id]}`},id?h('b',{},id):null);

export class UI{
  constructor(app,root){
    this.app=app;this.root=root;this.hudKey={};this.back=null;this.onkey=null;this.flash=null;
    root.append(this.hud=h('div',{id:'hud',hidden:true}),this.screen=h('div',{id:'screen',hidden:true}),this.film=h('div',{id:'film',hidden:true}),this.modal=h('div',{id:'modal',hidden:true}),this.extra=h('div',{id:'extra'}),
      h('div',{id:'deck'},this.line=h('div',{id:'line',role:'status','aria-live':'polite'}),this.foot=h('div',{class:'foot'}),this.tips=h('div',{class:'hints','aria-hidden':'true'})),this.caps=h('div',{id:'caps','aria-live':'off'}),this.tags=h('div',{id:'tags','aria-hidden':'true'}),this.words=h('div',{id:'words','aria-hidden':'true'}));
    this.buildHud();addEventListener('pointerdown',()=>{app.pointed++;this.byKeys=false;root.classList.remove('keys')},true);addEventListener('keydown',e=>{if(e.key==='Tab'||e.key.startsWith('Arrow')){this.byKeys=true;root.classList.add('keys')}},true);
  }
  get sound(){return this.app.sound}
  get open(){return !this.modal.hidden||!this.screen.hidden}
  hold(on){this.hud.inert=this.foot.inert=on}

  // ── screens ──
  // back: what Escape and the back button do. cls: look of the screen
  show(name,kids,{back=null,cls='',focus=true,key=null}={}){
    this.fm&&this.fm.away();
    this.screen.className=name+' '+cls;this.screen.replaceChildren();put(this.screen,[kids]);this.screen.hidden=false;this.name=name;this.root.dataset.screen=name.split(' ')[0];this.back=back;this.onkey=key;this.hold(true);if(/over/.test(cls))for(const e of this.extra.querySelectorAll('.pop'))e.remove();   // no number over a window
    if(focus){const f=this.screen.querySelector('[autofocus]')||this.screen.querySelector('button:not([disabled]),[tabindex="0"]');if(f)f.focus({preventScroll:true})}this.app.layout&&this.app.layout();
  }
  close(){this.screen.hidden=true;this.screen.replaceChildren();this.name='';this.root.dataset.screen='';this.back=null;this.onkey=null;this.hold(false);this.app.layout&&this.app.layout()}
  // A small window over everything. buttons: [[text, value, look], …]. Gives back a promise with the value.
  ask({title,text='',body=null,buttons=[['OK',true,'main']],cls='',escape}){
    this.fm&&this.fm.away();return new Promise(done=>{
      const before=document.activeElement,end=v=>{if(this.modal.hidden)return;this.modal.hidden=true;this.modal.replaceChildren();this.screen.inert=this.film.inert=false;this.hold(!this.screen.hidden);this.modalEnd=null;this.sound.play(v?'click':'back');if(before&&before.isConnected)before.focus({preventScroll:true});done(v)};
      this.modalEnd=()=>end(escape===undefined?buttons[buttons.length-1][1]:escape);
      this.modal.replaceChildren(h('div',{class:'box '+cls,role:'dialog','aria-modal':'true','aria-label':title},h('h2',{},title),text?h('p',{},text):null,body,h('div',{class:'row end'},buttons.map(([t,v,c],i)=>button(t,()=>end(v),{class:c||'',autofocus:i===0})))));
      this.modal.hidden=false;this.hold(true);this.screen.inert=this.film.inert=true;const f=this.modal.querySelector('[autofocus]');f&&f.focus({preventScroll:true});this.modalClose=end;
    });
  }
  // Keys that belong to menus. true: used up
  key(e){
    const f=document.activeElement,back=e.key==='Escape'||(e.key==='Backspace'&&!(f&&f.matches('textarea,select,input:not([type=checkbox])')));
    if(!this.modal.hidden){if(back){this.modalEnd&&this.modalEnd();return true}return this.walk(e,this.modal)}
    // the radio lies on top: Escape closes it first, and the arrows stay in it while it has the focus
    const fm=this.fm,inside=fm&&fm.shown&&fm.box.contains(f);if(fm&&fm.shown&&(e.key==='Escape'||back&&inside)){fm.close();const b=this.screen.hidden?null:this.screen.querySelector('[data-id="fm"]');if(b)b.focus({preventScroll:true});else if(inside)f.blur();return true}if(inside)return this.walk(e,fm.box);
    if(this.screen.hidden)return false;if(this.onkey&&this.onkey(e))return true;
    if(back&&this.back){this.sound.play('back');this.back();return true}return this.walk(e,this.screen);
  }
  // Arrow keys move between buttons, to the closest one in that direction
  walk(e,box){
    const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],a=document.activeElement;if(!d||(a&&(a.matches('input:not([type=checkbox]),select,textarea,[role=slider]'))))return false;
    const all=[...box.querySelectorAll('button:not([disabled]),input,select,a[href],[tabindex="0"]')].filter(b=>b.offsetParent&&!b.closest('[inert]'));if(!all.length)return false;if(!all.includes(a)){all[0].focus();return true}
    const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=null,bd=1e9;for(const b of all)if(b!==a){const q=b.getBoundingClientRect(),dx=q.left+q.width/2-x,dy=q.top+q.height/2-y,along=dx*d[0]+dy*d[1],side=Math.abs(dx*d[1])+Math.abs(dy*d[0]);if(along<4)continue;const w=along+side*2.2;if(w<bd){bd=w;best=b}}
    if(best){best.focus();this.sound.play('move')}return true;
  }

  // ── home ──
  home(o){
    const s=this.app.save.data,point=id=>this.app.point&&this.app.point(id),item=(id,text,ic,act,note,cls='')=>h('button',{type:'button',class:'item '+cls,data:{id},onclick:e=>{this.sound.play('click');act(e)},onpointerenter:()=>point(id),onfocus:()=>point(id)},icon(ic),h('span',{},text),note?h('em',{},note):null);
    const waiting=s.daily.list.filter(c=>!c.got&&c.have>=CHALLENGES.find(q=>q.id===c.id).goal).length;
    this.show('home',[
      h('div',{class:'left'},h('h1',{class:'title'},h('button',{type:'button',class:'logo',tabindex:'-1','aria-hidden':'true',html:logo(92),onclick:e=>o.logo(e)}),h('span',{html:wordmark(GAME.title)})),h('p',{class:'tag'},'Eight-ball after midnight.'),
        h('nav',{'aria-label':'Main menu'},
          h('button',{type:'button',class:'item big',data:{id:'play'},autofocus:true,onclick:()=>{this.sound.play('click');o.play()},onpointerenter:()=>point('play'),onfocus:()=>point('play')},icon('play'),h('span',{},'Play')),
          o.again?item('again',o.again.text,'replay',o.again.act,o.again.note):null,
          h('div',{class:'pair'},item('maps','Maps','map',o.maps),item('shop','Shop','shop',o.shop),item('locker','Inventory','locker',o.locker),item('cups','Achievements','cup',o.cups),item('challenges','Challenges','star',o.challenges,waiting?waiting+' ready':null),item('secrets','Secrets','book',o.secrets,this.app.save.found+'/30'),item('fm','24Z FM','radio',o.fm),item('settings','Settings','gear',o.settings),item('online','Multiplayer','people',()=>this.say('Multiplayer is coming soon. Not in this version.','',3),'Coming soon','soon'),item('credits','Credits','info',o.credits)))),
      h('div',{class:'corner'},coins(s.coins),this.badge()),h('button',{type:'button',class:'dj8','aria-label':'A small 8-ball',html:logo(50),onclick:e=>o.dj8(e)}),o.lobby||null,
      h('footer',{},h('b',{class:'beta'},'Beta'),h('button',{type:'button',class:'plain',onclick:()=>this.news()},`${GAME.version} · ${GAME.update}`),this.app.save.works?null:h('span',{class:'warn'},this.app.save.newer?'This browser holds a save from a newer version. Nothing will be changed in it.':'This browser does not let games save. Your progress lasts until you close the page.'))
    ],{cls:o.cls||'',focus:this.byKeys});
  }
  // The brass badge for ten secrets
  badge(){return this.app.save.found>=10?h('span',{class:'badge',role:'img',title:'10 secrets found','aria-label':'Brass badge: ten secrets found'},icon('star')):null}
  news(){this.ask({title:'What is new',cls:'wide',body:h('div',{class:'news'},CHANGES.map(c=>[h('h3',{},`${c.version} · ${c.date}`),h('ul',{},c.list.map(t=>h('li',{},t)))]))})}
  welcome(o){this.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(76)}),h('h2',{},'Good evening.'),h('p',{},'The table is free. New here, or do you know how to hold a cue?'),h('div',{class:'stack'},button('Learn in eight short lessons',o.learn,{class:'main',icon:'next',autofocus:true}),button('Play right away',o.play,{icon:'play'})),h('p',{class:'small'},`You start with $${START.coins+START.gift} of play money. The tutorial pays $${PAY.tutorial} and a cue. You can start it any time.`)),{back:o.play})}
  // ── the modes ──
  modes(o){
    const s=this.app.save.data;this.show('modes',[this.head('Choose your table',o.back),h('div',{class:'tiles'},MODES.map(m=>{
      const best=m.id==='crazy'&&s.best.crazy?`Best ${fmt(s.best.crazy)}`:m.id==='china'&&s.best.china?`Best ${fmt(s.best.china)}`:m.id==='tutorial'?`${s.lessons.filter(Boolean).length} of ${s.lessons.length}`:m.id==='normal'&&s.stats.wins?`${s.stats.wins} won`:null;
      if(m.locked)return h('div',{class:'tile locked',role:'group','aria-label':`${m.name}, coming soon`},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},`${m.name} — ${m.line}`),h('p',{},'Not in this version.')),h('button',{type:'button',class:'padlock','aria-label':'Look at the padlock',onclick:e=>o.lock(e)},icon('lock')));
      return h('button',{type:'button',class:'tile',data:{id:m.id},autofocus:m.id===(s.last&&MODES.some(q=>q.id===s.last.mode&&!q.locked)?s.last.mode:'normal'),onclick:()=>{this.sound.play('click');o.pick(m.id)}},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},m.name),h('p',{},m.line)),best?h('em',{},best):null)}))],{back:o.back});
  }
  setup(o){                                                              // who, and one rack or best of three
    let rival=o.rival,best=o.best;const draw=()=>{this.show('setup',[this.head(o.name||'Normal',o.back),h('div',{class:'panel'},h('h3',{},'Against the computer'),h('div',{class:'pick'},RIVALS.map(r=>h('button',{type:'button',class:'card'+(r.id===rival?' on':''),'aria-pressed':String(r.id===rival),onclick:()=>{rival=r.id;this.sound.play('move');draw();this.screen.querySelector('.card.on').focus()}},h('b',{},r.name),h('span',{},r.line),h('em',{},`A win pays $${o.bonus}`)))),h('h3',{},'How long'),h('div',{class:'seg'},[[1,'One rack'],[3,'Best of three']].map(([n,t])=>h('button',{type:'button',class:n===best?'on':'','aria-pressed':String(n===best),onclick:e=>{best=n;this.sound.play('move');draw();this.screen.querySelector('.seg .on').focus()}},t))),
      o.chaos?[h('h3',{},'Chaos intensity'),this.intensity(o.chaos)]:null,h('p',{class:'small'},o.chaos?'A real match with real rules. The events never take a ball that decides it, and every match can be finished.':'House rules: ball in hand after a foul. Call only the pocket for the 8.'),h('div',{class:'row end'},o.breaks?button('The Break Show: three breaks',o.breaks,{icon:'replay'}):null,button('Rack them up',()=>o.start(rival,best),{class:'main',icon:'play'})))],{back:o.back,focus:false});const m=this.screen.querySelector('.main');if(this.byKeys&&!this.screen.contains(document.activeElement))m.focus()};draw();
  }
  // Six steps from no chaos to maximum brainrot
  intensity(set){
    const at=()=>LEVELS.reduce((b,l)=>Math.abs(l[0]-set.level)<Math.abs(b[0]-set.level)?l:b),line=h('p',{class:'small lvl','aria-live':'polite'},at()[1]+'.'),seg=h('div',{class:'seg chaosseg',role:'group','aria-label':'Chaos intensity'},LEVELS.map(l=>h('button',{type:'button',class:l===at()?'on':'','aria-pressed':String(l===at()),'aria-label':`${l[0]*100} percent: ${l[1]}`,onclick:e=>{set.level=l[0];this.app.save.write();this.sound.play('move');line.textContent=l[1]+'.';for(const b of seg.children){const on=b===e.currentTarget;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}}},l[0]*100+'%')));return h('div',{class:'intensity'},seg,line);
  }
  // China Mode: every event can be started by hand, for fun and for testing. Those do not count for achievements.
  remote(o){
    const tile=e=>{const no=o.can(e),off=no==='people'||no==='horror'||no==='map',n=o.seen[e.id]||0;return h('button',{type:'button',class:'ev'+(n?' seen':''),disabled:off,data:{id:e.id},onclick:()=>{this.sound.play('click');o.start(e.id)}},h('i',{},e.n?String(e.n):'+'),h('b',{},e.name),h('span',{},off?(no==='people'?'Background people are off':'Horror effects are off'):e.kind==='shot'?'With the next shot':e.kind==='hold'?'Before the next shot':n?`Seen ${n}×`:'Now'))};
    const back=BACK.includes(o.room),here=EVENTS.filter(e=>e.maps&&(e.maps.includes(o.room)||back&&e.maps.includes('BACK')));
    this.show('remote',[this.head('Chaos Remote',o.back,h('span',{})),h('div',{class:'panel scroll'},h('p',{class:'small'},'Press one and watch. What you start here does not count for achievements.'),this.intensity(o.set),here.length?[h('h3',{},'Only on this map'),h('div',{class:'evs'},here.map(tile))]:null,h('h3',{},'The 33 main events'),h('div',{class:'evs'},EVENTS.filter(e=>e.n).map(tile)),h('h3',{},'All together'),h('div',{class:'evs'},EVENTS.filter(e=>e.id==='dqbrainrot').map(tile)))],{back:o.back});
  }
  head(title,back,extra=null){return h('header',{},back?h('button',{type:'button',class:'round','aria-label':'Back',onclick:()=>{this.sound.play('back');back()}},icon('back')):null,h('h2',{},title),h('div',{class:'gap'}),extra||coins(this.app.save.data.coins))}

  // ── challenges ──
  challenges(o){
    const s=this.app.save,p=s.data.pin,[k,id]=p?p.split(':'):[],pin=p?ITEMS[k].find(i=>i.id===id):null;
    this.show('challenges',[this.head('Challenges',o.back),h('div',{class:'panel'},h('p',{class:'small'},'Three new ones every day. No streaks, nothing to lose.'),h('div',{class:'list'},s.today().map(c=>{const q=CHALLENGES.find(x=>x.id===c.id),done=c.have>=q.goal;return h('div',{class:'job'+(done?' done':'')},h('div',{},h('b',{},q.text),h('div',{class:'bar',role:'img','aria-label':`${c.have} of ${q.goal}`},h('i',{css:`width:${clamp(c.have/q.goal,0,1)*100}%`})),h('span',{},`${fmt(c.have)} of ${fmt(q.goal)}`)),c.got?h('span',{class:'ok'},icon('check'),'Collected'):done?button('Collect $'+q.coins,()=>{const n=s.collect(c.id);if(n){this.sound.play('coin');this.challenges(o)}},{class:'main'}):coins(q.coins))})),
      pin?h('div',{class:'pinned'},icon('pin'),h('div',{},h('b',{},pin.name),h('div',{class:'bar'},h('i',{css:`width:${clamp(s.data.coins/pin.price,0,1)*100}%`})),h('span',{},s.data.coins>=pin.price?'You can buy it now.':`$${fmt(pin.price-s.data.coins)} to go`)),button('Shop',o.shop)):h('p',{class:'small'},'Pin something in the Shop to see here how much you still need.'))],{back:o.back});
  }

  // ── settings: menus.js ──
  settings(o){return this.app.menus.settings(o)}
  // Every key there is right now. Keys that were changed are shown the way they are.
  controls(){
    const K=this.app.keys,k=(...ids)=>ids.map(i=>K.label(i)).join(' / '),all=i=>K.of(i).map(label).join(' or ')||'no key',rows=[['Mouse','Aim. Press, pull back, let go: shoot'],['Right of the screen','Power bar and Shoot button'],
      [k('aimLeft','aimRight'),'Turn the aim'],[k('fine')+', hold','Precision aiming, and small steps'],[k('powerUp','powerDown'),'Power'],[all('shoot'),'Hold to charge, let go to shoot'],[all('shootBar'),'Shoot with the power on the bar, or confirm'],[k('spinUp','spinDown','spinLeft','spinRight'),'Spin'],[k('spinReset'),'Spin back to the middle'],[k('tiltUp','tiltDown'),'Raise or lower the back of the cue'],[all('next'),'Next ball, or next pocket for the 8'],[k('ball1')+' to '+k('ball9'),'Choose ball 1 to 9'],[k('ball10')+' to '+k('ball15'),'Choose ball 10 to 15'],[all('ball0'),'Choose the cue ball'],[all('inspect'),'Look at the remaining balls'],[all('reset'),'Reset the shot'],[all('guide'),'Aiming line'],[all('touch'),'Touch something in the room'],
      [k('view')+' / '+k('overhead'),'Next camera, camera from above'],[k('camLeft','camRight','camUp','camDown'),'Turn and raise the camera'],[k('zoomIn','zoomOut','camReset'),'Zoom, and camera back to normal'],[k('chaos','cinema','memes','npcs'),'China Mode: events, cinema, memes, people'],[all('edit'),'Practice: move balls'],[all('spawn'),'Practice: new ball'],[all('remove'),'Practice: take the chosen ball away'],[k('undo','redo'),'Practice: undo and redo'],[all('tableReset'),'Practice: rack again'],[all('circle'),'Practice: circle for the cue ball'],[all('showMe'),'Tutorial: show me'],[k('mute','track','music'),'Music off, next track, pause the music'],[all('help'),'This list'],[all('settings'),'Settings'],[all('shop'),'Shop'],[all('maps'),'Maps'],[all('full'),'Full screen'],[all('pause'),'Cancel a drawn shot, or pause']],half=Math.ceil(rows.length/2);
    return this.ask({title:'All keys',cls:'wider',body:h('div',{class:'keys2'},[rows.slice(0,half),rows.slice(half)].map(l=>h('table',{class:'keys'},l.map(([a,b])=>h('tr',{},h('th',{},a),h('td',{},b)))))),buttons:[['OK',true,'main'],['Change the keys','set']],escape:true}).then(v=>{if(v==='set'){const a=this.app,was=this.back,home=this.name==='home'||!this.name;a.menus.settings({back:home?()=>a.home():a.paused&&a.pauseShow?a.pauseShow:was||(()=>a.home()),tab:'keys'})}});
  }
  copySave(text=''){const t=text||this.app.save.export(),area=h('textarea',{readonly:true,rows:5,'aria-label':'Your save'});area.value=t;const p=this.ask({title:'Copy save',text:'This text is your whole save. Keep it somewhere, or paste it on another computer.',body:h('div',{class:'copy'},area,button('Copy',async e=>{const b=e.currentTarget.lastChild;area.select();try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent=document.execCommand&&document.execCommand('copy')?'Copied':'Press Ctrl+C'}})),buttons:[['Done',true,'main']]});area.select();return p}
  async loadSave(text=''){
    const area=h('textarea',{rows:5,placeholder:'POOL24Z-1-…','aria-label':'Paste a save here'}),note=h('p',{class:'small',role:'status'},'Paste the text of a copied save.');area.addEventListener('input',()=>{const d=this.app.save.inspect(area.value);note.textContent=!area.value.trim()?'Paste the text of a copied save.':d?`Found: $${fmt(d.coins)}, ${Object.values(d.owned).reduce((a,l)=>a+l.length,0)} things, ${Object.keys(d.secrets).length} secrets.`:'This is not a complete save.'});
    if(text){area.value=text;area.dispatchEvent(new Event('input'))}
    const ok=await this.ask({title:'Load a save',text:'The save in this browser will be replaced. Copy it first if you want to keep it.',body:h('div',{class:'copy'},area,note),buttons:[['Replace my save',true,'main'],['Cancel',false]],escape:false});if(!ok)return;
    if(this.app.save.import(area.value)){this.sound.play('coin');this.app.changed('all');this.say('Save loaded.','good')}else{this.sound.play('no');this.ask({title:'That did not work',text:'The text is not a complete save. Nothing was changed.'})}
  }

  // ── pause and results ──
  pause(o){this.show('pause',h('div',{class:'box'},h('h2',{},'Paused'),h('p',{},o.text||''),h('div',{class:'stack'},button('Resume',o.resume,{class:'main',icon:'play',autofocus:true}),o.settings?button('Settings',o.settings,{icon:'gear'}):null,(o.extra||[]).map(([t,f,c])=>button(t,f,{icon:c})),button('Controls',()=>this.controls(),{icon:'info'}),o.restart?button(o.restartText||'Restart',o.restart,{icon:'replay'}):null,button('Exit',o.exit,{icon:'back'}))),{back:o.resume,cls:'over'})}
  // lines: [{text, coins}], total, extra rows, buttons
  results(o){
    const rows=o.lines||[];this.show('results',h('div',{class:'box '+(o.tone||'')},o.over?h('p',{class:'over'},o.over):null,h('h2',{},o.title),o.text?h('p',{},o.text):null,o.score?h('div',{class:'score'},o.score):null,
      rows.length?h('table',{class:'pay'},rows.map(l=>h('tr',{},h('th',{},l.text),h('td',{},l.points!==undefined?fmt(l.points):'+$'+fmt(l.coins)))),o.total!==undefined?h('tr',{class:'sum'},h('th',{},o.paid===false?'Already paid':'Together'),h('td',{},coins(o.total))):null):null,
      o.balance!==undefined?h('p',{class:'small'},`You have $${fmt(o.balance)}.`+(o.pin?' '+o.pin:'')):null,o.extra||null,h('div',{class:'row'},o.buttons.map(([t,act,c,ic],i)=>button(t,()=>{this.sound.play('click');act()},{class:c||'',icon:ic,autofocus:i===0})))),{cls:'over',back:o.back||null});
  }

  // ── while playing ──
  buildHud(){
    const A=this.app,b=(cls,ic,text,act)=>h('button',{type:'button',class:'round '+cls,'aria-label':text,title:text,onclick:e=>{this.sound.play('click');act(e);if(!this.byKeys)e.currentTarget.blur()}},icon(ic));
    this.cards=[h('div',{class:'card l'}),h('div',{class:'mid'}),h('div',{class:'card r'})];
    this.views={cue:b('','cue','View down the cue',()=>A.act('view','cue')),wide:b('','wide','Broadcast view',()=>A.act('view','wide')),top:b('','top','Overhead view',()=>A.act('view','top'))};
    this.replayB=b('replay','replay','Replay the last shot',()=>A.act('replay'));this.pinB=b('pin small','pin','Keep the spin after the shot',()=>A.act('pin'));
    const ns=(t,o)=>{const e=document.createElementNS(SVG,t);for(const k in o)e.setAttribute(k,o[k]);return e},spin=this.spin=ns('svg',{viewBox:'-50 -50 100 100',class:'spin',role:'slider',tabindex:'0','aria-label':'Where the cue hits the ball','aria-valuenow':'0'});
    spin.innerHTML='<defs><radialGradient id="sb" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf4"/><stop offset=".7" stop-color="#e3d9bf"/><stop offset="1" stop-color="#a89b7c"/></radialGradient></defs><circle r="46" fill="url(#sb)"/><circle r="26" fill="none" stroke="#0b1326" stroke-opacity=".35" stroke-dasharray="3 3"/><path d="M-9 0H9M0-9V9" stroke="#0b1326" stroke-opacity=".35"/><circle class="tiphint" r="10.5" fill="none" stroke="#12805f" stroke-width="3.5" hidden/><circle class="dot" r="7.5" fill="#2f7fd6" stroke="#0b1326" stroke-width="2"/>';this.dot=spin.querySelector('.dot');this.tipHint=spin.querySelector('.tiphint');
    const tipAt=e=>{const r=spin.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100-50,y=(e.clientY-r.top)/r.height*100-50;A.act('spin',[x/52,-y/52])};spin.addEventListener('pointerdown',e=>{spin.setPointerCapture(e.pointerId);this.spinning=true;tipAt(e);e.preventDefault()});spin.addEventListener('pointermove',e=>{if(this.spinning)tipAt(e)});spin.addEventListener('pointerup',()=>{this.spinning=false});spin.addEventListener('pointercancel',()=>{this.spinning=false});spin.addEventListener('dblclick',()=>A.act('spin',[0,0]));
    const power=this.power=ns('svg',{viewBox:'0 0 66 260',class:'power',role:'slider',tabindex:'0','aria-label':'Power','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'}),arc='M56 250Q6 130 56 10';
    power.innerHTML=`<path d="${arc}" class="back"/><path d="${arc}" class="fill" pathLength="100"/><g class="ticks">${[.25,.5,.75].map(t=>{const y=250-240*t,x=(1-t)**2*56+2*t*(1-t)*6+t*t*56;return `<path d="M${x-11} ${y}h22"/>`}).join('')}</g><circle class="knob" r="7"/>`;this.fill=power.querySelector('.fill');this.knob=power.querySelector('.knob');
    const powerAt=e=>{const r=power.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*260;A.act('power',clamp((250-y)/240,.01,1))};power.addEventListener('pointerdown',e=>{power.setPointerCapture(e.pointerId);this.powering=true;powerAt(e);e.preventDefault()});power.addEventListener('pointermove',e=>{if(this.powering)powerAt(e)});power.addEventListener('pointerup',()=>{this.powering=false});power.addEventListener('pointercancel',()=>{this.powering=false});
    power.addEventListener('keydown',e=>{const d={ArrowUp:.01,ArrowRight:.01,ArrowDown:-.01,ArrowLeft:-.01,PageUp:.1,PageDown:-.1}[e.key];if(d){A.act('power',clamp((this.lastPower||0)+d,.01,1));e.preventDefault();e.stopPropagation()}});
    this.pct=h('b',{class:'pct'},'0%');this.shootB=h('button',{type:'button',class:'btn main shoot',onclick:e=>{A.act('shoot');if(!this.byKeys)e.currentTarget.blur()}},h('span',{},'Shoot'));this.sideBox=h('div',{class:'sidebox'});
    const lean=d=>()=>A.act('lean',d*Math.PI/36);this.tiltT=h('b',{},'0°');this.tiltBox=h('div',{class:'tiltbox',role:'group','aria-label':'How high the back of the cue is'},b('small','plus','Raise the back of the cue',lean(1)),this.tiltT,b('small','minus','Lower the back of the cue',lean(-1)));this.strip=h('div',{class:'strip'},this.stripA=h('p',{}),this.stripB=h('p',{}),this.stripC=h('p',{class:'pick1'}));this.ballBox=h('div',{class:'ballbox',hidden:true,role:'group','aria-label':'Balls on the table'});
    put(this.hud,[h('div',{class:'top'},this.cards,b('pause','pause','Pause (Escape)',()=>A.act('pause'))),h('div',{class:'lcol'},this.views.cue,this.views.wide,this.views.top,h('hr'),b('small','plus','Zoom in (+)',()=>A.act('zoom',1.18)),b('small','minus','Zoom out (−)',()=>A.act('zoom',1/1.18)),this.replayB),h('div',{class:'spinbox'},spin,this.pinB),h('div',{class:'rcol'},power,this.pct,this.shootB),this.tiltBox,this.strip,this.ballBox,this.sideBox]);
  }
  // Buttons say which key does the same. Somebody may have changed it.
  tells(){
    const K=this.app.keys,l=['view','overhead','pin','tiltUp','tiltDown','spinReset'].map(i=>K.label(i));this.set('tells',l,()=>{const put1=(e,text,k)=>{const s=k==='no key'?text:`${text} (${k})`;e.title=s;e.setAttribute('aria-label',s)},[v,o,p,u,d,x]=l;
      put1(this.views.cue,'View down the cue',v);put1(this.views.wide,'Broadcast view',v);put1(this.views.top,'Overhead view',o);put1(this.pinB,'Keep the spin after the shot',p);put1(this.tiltBox.firstChild,'Raise the back of the cue',u);put1(this.tiltBox.lastChild,'Lower the back of the cue',d);this.spin.setAttribute('aria-label',`Where the cue hits the ball. Arrow keys move it${x==='no key'?'':`, ${x} puts it in the middle`}.`)});
  }
  set(part,key,fn){const k=JSON.stringify(key??null);if(this.hudKey[part]===k)return;this.hudKey[part]=k;fn()}
  // s: {left, mid, right: nodes as data, view, power, live, side, up, pin, shoot, replay, foot: [[text, act, look]], hide: ['spin','power']}
  play(s){
    if(this.hud.hidden){this.hud.hidden=false;this.app.layout()}this.tells();
    const card=(n,c)=>this.set('c'+n,c,()=>{const e=this.cards[n];e.hidden=!c;if(!c)return;e.className=(n===1?'mid':'card '+(n?'r':'l'))+(c.on?' on':'')+(c.cls?' '+c.cls:'');e.replaceChildren();put(e,[c.name?h('div',{class:'who'},h('b',{},c.name),c.note?h('span',{},c.note):null):null,c.balls?h('div',{class:'chips'},c.balls.map(b=>chip(b[0],{off:b[1]}))):null,c.big!==undefined?h('div',{class:'big'},c.big):null,c.text?h('p',{},c.text):null,c.facts?h('dl',{class:'facts'},c.facts.map(([k,v,b])=>h('div',{},h('dt',{},k),h('dd',{class:b?'hit':''},b?chip(b):null,b&&!v?`Ball ${b}`:v)))):null,c.dots?h('div',{class:'dots',...(c.title?{title:c.title,role:'img','aria-label':c.title}:{})},c.dots.map(d=>h('u',{class:d}))):null])});
    card(0,s.left);card(1,this.flash||s.mid);card(2,s.right);
    this.set('view',[s.view,s.replay,s.pin,s.hide],()=>{for(const k in this.views){this.views[k].classList.toggle('on',s.view===k);this.views[k].setAttribute('aria-pressed',String(s.view===k))}this.replayB.hidden=!s.replay;this.pinB.classList.toggle('on',!!s.pin);this.pinB.setAttribute('aria-pressed',String(!!s.pin));const no=s.hide||[];this.hud.querySelector('.spinbox').hidden=no.includes('spin');this.hud.querySelector('.rcol').hidden=no.includes('power');this.hud.querySelector('.lcol').hidden=no.includes('views')});
    const p=Math.round((s.live??s.power)*100);if(p!==this.shown||this.pulling!==s.pulling){this.shown=p;this.pulling=s.pulling;const t=p/100;this.fill.style.strokeDasharray=`${p} 200`;this.knob.setAttribute('cx',(1-t)**2*56+2*t*(1-t)*6+t*t*56);this.knob.setAttribute('cy',250-240*t);this.pct.textContent=p+'%';this.power.setAttribute('aria-valuenow',p);this.power.classList.toggle('hot',!!s.pulling)}this.lastPower=s.power;
    this.dot.setAttribute('cx',(s.side*52).toFixed(1));this.dot.setAttribute('cy',(-s.up*52).toFixed(1));this.set('tip',[Math.round(s.side*20),Math.round(s.up*20)],()=>this.spin.setAttribute('aria-valuetext',s.side||s.up?`${s.up>0?'top':'bottom'} ${Math.abs(Math.round(s.up*200))}%, ${s.side>0?'right':'left'} ${Math.abs(Math.round(s.side*200))}%`:'middle'));
    this.set('hint',[s.hint??null],()=>{const on=s.hint!=null;this.tipHint.toggleAttribute('hidden',!on);if(on)this.tipHint.setAttribute('cy',(-s.hint*52).toFixed(1))});
    this.lower(s);this.set('shoot',[s.shoot],()=>{this.shootB.disabled=!s.shoot});
    // A message that fades out keeps its place, or the buttons beside it would jump away from under somebody's hand. It gives the
    // place free when the buttons change anyway.
    this.set('foot',[(s.foot||[]).map(f=>[f[0],f[2],f[3]])],()=>{if(!this.line.classList.contains('on'))this.line.classList.add('gone');this.foot.replaceChildren();put(this.foot,(s.foot||[]).map(([t,act,c,ic])=>button(t,e=>{this.sound.play('click');act();if(!this.byKeys&&e.currentTarget)e.currentTarget.blur()},{class:c||'',icon:ic})))});
  }
  // Numbers along the lower edge: mode, chaos, time, balls left, the chosen ball, how high the cue is, and the keys that work right now
  lower(s){
    const no=s.hide||[],off=no.includes('strip'),spin=no.includes('spin');this.set('low',[off,spin],()=>{this.strip.hidden=off;this.tiltBox.hidden=spin});
    const deg=Math.round((s.tilt||0)*180/Math.PI);this.set('deg',[deg],()=>{this.tiltT.textContent=deg+'°';this.tiltBox.classList.toggle('up',deg>0)});
    if(!off){const t=Math.floor(s.time||0),c=s.chaos;this.set('sa',[s.mode,c],()=>{this.stripA.textContent=s.mode+(c===undefined?'':c?` · chaos ${c}%`:' · chaos off')});this.set('sb',[t,s.rest],()=>{this.stripB.textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')} · ${s.rest} ball${s.rest===1?'':'s'} left`});
      this.set('sc',[s.sel,s.ok],()=>{this.stripC.replaceChildren();if(s.sel>0)put(this.stripC,[chip(s.sel),h('span',{class:s.ok?'':'bad'},s.ok?'legal target':'not legal now')]);else if(s.sel===0)put(this.stripC,[chip(0),h('span',{},'cue ball')])})}
    this.set('balls',[s.balls,s.sel],()=>{const l=s.balls;this.ballBox.hidden=!l;if(!l)return;this.ballBox.replaceChildren();put(this.ballBox,[h('p',{},'Balls on the table. ',h('small',{},'A bright ring: may be hit first.')),h('div',{},l.map(([id,gone,ok])=>h('button',{type:'button',class:(ok&&!gone?'ok ':'')+(s.sel===id?'on':''),disabled:gone,'aria-label':`Ball ${id}, ${gone?'potted':ok?'may be hit first':'not first'}`,onclick:e=>{this.app.stage.chooseBall&&this.app.stage.chooseBall(id);if(!this.byKeys)e.currentTarget.blur()}},chip(id,{off:gone}))))])});
    const K=this.app.keys,l=s.hints;this.set('hints',[l&&l.map(([ids,t])=>[ids.map(i=>K.label(i)),t])],()=>{this.tips.replaceChildren();if(l)put(this.tips,l.map(([ids,t])=>h('span',{},[...new Set(ids.map(i=>K.label(i)))].map(x=>h('kbd',{},x)),t)))});
  }
  hideHud(){this.hud.hidden=true;this.tips.replaceChildren();this.sideBox.replaceChildren();this.foot.replaceChildren();this.hudKey={};this.say('')}
  // How much of the window the buttons need: left, top, right, bottom
  area(){
    if(this.hud.hidden)return [0,0,0,0];const w=innerWidth,b=s=>{const e=this.hud.querySelector(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width?r:null},t=b('.top'),l=b('.lcol'),r=b('.rcol'),sp=b('.spinbox'),side=this.sideBox.childElementCount?this.sideBox.getBoundingClientRect():null;
    const narrow=w<620;return [Math.max(l?l.right+4:0,!narrow&&sp?sp.right+4:0,side&&side.left<w/2&&!narrow?side.right+8:0),(t?t.bottom:0)+4,r?w-r.left+2:0,this.deckRoom??(narrow?90:62)];
  }

  // ── messages ──
  say(text,tone='',seconds=4.5){clearTimeout(this.sayT);this.line.className=tone;this.line.textContent=text;this.line.classList.toggle('on',!!text);if(text&&seconds)this.sayT=setTimeout(()=>this.line.classList.remove('on'),seconds*1000);this.place()}
  // How high a message is and where the card of a secret ends: captions keep clear of both. They move away at once, but never back under
  // somebody's eyes.
  place(){const l=this.line,on=l.classList.contains('on'),s=this.root.style,c=this.root.querySelector('.secret');if(on||!this.caps.childElementCount)s.setProperty('--msg',on?l.offsetHeight+6+'px':'0px');if(c)s.setProperty('--below',c.offsetTop+c.offsetHeight+8+'px');else s.removeProperty('--below')}
  // A few words that rise from a place on the table, below the cards at the top
  pop(text,x,y,tone=''){const [l,t,r]=this.area();x=Math.max(l+24,Math.min(innerWidth-r-24,x));y=Math.max(t+44,y);const e=h('div',{class:'pop '+tone,css:`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px`},text);this.extra.append(e);setTimeout(()=>e.remove(),1500);return e}
  caption(text){if(!this.app.save.data.settings.captions)return;this.place();const was=this.caps.lastElementChild,e=h('span',{},text);if(was&&was.textContent===text)was.remove();this.caps.append(e);while(this.caps.childElementCount>3)this.caps.firstChild.remove();setTimeout(()=>e.remove(),3600)}
  // Little numbers beside the balls, if somebody wants to see them all the time
  numbers(list){const t=this.tags;while(t.childElementCount<list.length)t.append(h('i',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){const s=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;if(e.style.transform!==s)e.style.transform=s;const c=(b.id>8?'s':'')+(b.on?' on':'');if(e.textContent!==String(b.id)||e.className!==c){e.textContent=b.id;e.className=c}}})}
  // Small words beside places on the table. list: [{text, x, y, cls, from, to}]. from, to: the whole word stays between them
  labels(list){const t=this.words;if(!list.length&&!t.childElementCount)return;while(t.childElementCount<list.length)t.append(h('span',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){if(e.className!==(b.cls||''))e.className=b.cls||'';if(e.textContent!==b.text){e.textContent=b.text;e.wide=0}let x=b.x;if(b.to!==undefined){const w=(e.wide||(e.wide=e.offsetWidth))/2+6;x=Math.max(b.from+w,Math.min(b.to-w,x))}e.style.transform=`translate(${x.toFixed(1)}px,${b.y.toFixed(1)}px) translate(-50%,-50%)`}})}
  // Loading, with a way out if something fails
  // cinema: the big screen with the hall. Everything else is a small bar over the picture.
  cinema(dest){this.cine=this.cine||new Loader(this);this.cine.still=!this.app.save.data.settings.motion||!this.app.more.chaos.animations;this.cine.onrare=k=>this.app.rareLoad&&this.app.rareLoad(k);this.cine.show(dest);if(this.app.radio)this.app.radio.go('load')}
  loading(text,k=0,thin=false){if(this.cine&&this.cine.open){this.cine.set(k,text);return}if(this.loadBox===undefined||!this.loadBox.isConnected)this.root.append(this.loadBox=h('div',{id:'load',role:'status'},h('div',{class:'spin8',html:logo(72)}),h('b',{}),h('div',{class:'bar'},h('i'))));this.loadBox.className=thin?'thin':'';this.loadBox.querySelector('b').textContent=text;this.loadBox.querySelector('i').style.width=Math.round(k*100)+'%';this.loadBox.hidden=false}
  loaded(){if(this.loadBox)this.loadBox.hidden=true;if(this.cine&&this.cine.open&&!this.cineHold)this.cine.hide()}
}
export {fmt};
