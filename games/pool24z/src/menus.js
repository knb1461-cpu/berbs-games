// The big pages of the menu: settings with all their tabs, every key and how to change it, achievements and numbers, credits.
import {QUALITY,ITEMS,KINDS,RIVALS,GAME} from './data.js';
import {h,icon} from './dom.js';
import {button,coins,fmt} from './ui.js';
import {AUDIO,CHAOS} from './more.js';
import {ACTIONS,GROUPS,PRESETS,RESERVED,action,label} from './keys.js';
import {ACHIEVEMENTS,progressOf,mainSeen} from './progress.js';
import {TRACKS} from './radio.js';
import {item} from './save.js';

const TABS=[['play','Playing','cue'],['keys','Controls','key'],['sound','Sound','speaker'],['picture','Picture','eye'],['chaos','Chaos','bolt'],['access','Accessibility','people'],['save','Your save','locker']];
// What somebody hears when they move a slider: one sound of that kind
const TRY={master:'good',balls:'ball',cue:'cue',menu:'click',special:'coin'};

export class Menus{
  constructor(app){this.app=app;this.ui=app.ui;this.tab='play';this.page='cups';this.waiting=null}
  get set(){return this.app.save.data.settings}
  get more(){return this.app.more}

  // ── the rows ──
  // at: the part of the save a row changes. key: the name in there.
  store(at,key,v){if(at===this.set)this.app.save.set(key,v);else{at[key]=v;this.app.save.write()}this.app.changed(at===this.set?key:'more')}
  slider(at,key,text,{note='',try1=''}={}){
    const b=h('b',{},Math.round(at[key]*100)+'%');return h('label',{class:'opt'},h('span',{},text,note?h('small',{},note):null),h('input',{type:'range',min:0,max:100,step:5,value:Math.round(at[key]*100),data:{k:'s-'+key},'aria-label':text,oninput:e=>{this.store(at,key,+e.target.value/100);b.textContent=e.target.value+'%'},onchange:()=>this.sample(try1)}),b);
  }
  sample(name){const s=this.app.sound;if(name==='ball')s.hear({type:'hit',a:1,b:2,v:2.4,x:0,z:0});else if(name==='cue')s.hear({type:'cue',v:3,x:0,z:0,a:0});else s.play(name||'click')}
  flip(at,key,text,note='',turned=false){return h('label',{class:'opt flip'},h('span',{},text,note?h('small',{},note):null),h('input',{type:'checkbox',role:'switch',data:{k:'f-'+key},checked:turned?!at[key]:at[key],onchange:e=>{this.store(at,key,turned?!e.target.checked:e.target.checked);this.app.sound.play('click')}}))}
  choice(at,key,text,list,note=''){
    return h('div',{class:'opt',role:'group','aria-label':text},h('span',{},text,note?h('small',{},note):null),h('div',{class:'seg'},list.map(([v,t])=>h('button',{type:'button',data:{k:'c-'+key+v},class:at[key]===v?'on':'','aria-pressed':String(at[key]===v),onclick:e=>{this.store(at,key,v);this.app.sound.play('move');for(const b of e.currentTarget.parentNode.children){const on=b===e.currentTarget;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))}}},t))));
  }

  // ── settings ──
  settings({back,tab}={}){
    if(tab)this.tab=tab;if(back)this.back=back;this.stopWait();const ui=this.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,go=k=>{this.tab=k;this.app.sound.play('move');this.settings()};
    ui.show('settings',[ui.head('Settings',this.back,h('span',{})),h('div',{class:'seg tabrow',role:'tablist','aria-label':'Settings'},TABS.map(([k,t,ic])=>h('button',{type:'button',role:'tab',data:{k:'t-'+k},class:this.tab===k?'on':'','aria-selected':String(this.tab===k),onclick:()=>go(k)},icon(ic),h('span',{},t)))),this[this.tab+'Tab']()],{back:this.back,focus:!was,cls:'t-'+this.tab,key:e=>this.tabKey(e,go)});
    if(was){const e=ui.screen.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}
  }
  // Left and right on the row of tabs change the tab
  tabKey(e,go){const a=document.activeElement,d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||!a||a.getAttribute('role')!=='tab')return false;const i=TABS.findIndex(t=>t[0]===this.tab),n=TABS[(i+d+TABS.length)%TABS.length][0];go(n);const b=this.ui.screen.querySelector(`[data-k="t-${n}"]`);b&&b.focus();return true}
  playTab(){
    const s=this.set,m=this.more;return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Aiming'),this.choice(s,'guide','Aiming line',[['full','Full'],['short','Short'],['off','Off']]),this.choice(s,'aim','With the mouse',[['drag','Drag back'],['click','Click to aim']],'Click to aim: one click holds the line. Then hold Space, or use the bar and Shoot.'),this.flip(m.controls,'auto','Aim at a ball when I choose it','With the number keys or Tab. You can still change the line.')),
      h('section',{class:'panel'},h('h3',{},'At the table'),this.flip(s,'numbers','Always show ball numbers'),this.flip(s,'fast','Computer plays faster'),this.flip(m.controls,'hints','Show which keys work right now'),this.app.save.found>=20?this.choice(s,'board','Scoreboard',[['classic','Classic'],['midnight','Midnight']]):null,h('div',{class:'row'},button('All keys',()=>this.ui.controls(),{icon:'info'}))));
  }
  soundTab(){
    const a=this.more.audio,s=this.set,row=(k,t,n)=>this.slider(a,k,t,{note:n,try1:TRY[k]});return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'How loud'),row('master','Everything'),row('music','Music'),row('balls','Ball collisions'),row('cue','Cue stick'),row('menu','Menu sounds'),row('ambience','Room sounds'),row('special','Special effects')),
      h('section',{class:'panel'},h('h3',{},'On and off'),this.flip(a,'muteMusic','Mute the music'),this.flip(s,'muted','Mute everything'),this.flip(a,'clean','Clean music','No radio tricks: nothing slows down, crackles, plays backwards or sounds like underwater.'),this.flip(s,'captions','Captions for sounds'),h('div',{class:'row'},button('Open 24Z FM',()=>this.ui.fm.open(),{icon:'radio'}),button('Back to normal',()=>{Object.assign(a,AUDIO);this.store(s,'muted',false);this.app.sound.play('good');this.settings()},{icon:'undo',data:{k:'b-audio'}}))));
  }
  pictureTab(){
    const s=this.set,now=QUALITY[this.app.view.level];return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Quality'),this.choice(s,'quality','How much the computer draws',[['auto','Auto'],...Object.entries(QUALITY).map(([k,q])=>[k,q.name])],s.quality==='auto'?`Auto gets smaller by itself when the picture is not smooth. Right now: ${now.name}.`:'Every setting has the same balls, rules, maps and events.'),document.fullscreenEnabled?h('div',{class:'row'},button('Full screen',()=>this.app.fullscreen(),{icon:'full'})):null),
      h('section',{class:'panel'},h('h3',{},'Movement'),this.flip(s,'motion','Moving cameras','Off: reduced motion everywhere.'),this.flip(s,'shake','Camera shake'),this.flip(s,'flashes','Flashes')));
  }
  chaosTab(){
    const c=this.more.chaos,row=(k,t,n)=>this.slider(c,k,t,{note:n});return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Chaos intensity in China Mode'),this.ui.intensity(c),this.flip(c,'events','Chaos events','Off: China Mode is almost normal pool.'),this.flip(c,'horror','Horror effects','Skeletons, strange figures, dark hallways.'),this.flip(c,'npcs','Background people'),this.flip(c,'memes','Meme captions'),this.flip(c,'cinema','Cinematic camera','Shows the event while you do not aim.')),
      h('section',{class:'panel'},h('h3',{},'How much of it'),row('crowd','Crowd'),row('shake','Camera shake'),row('sounds','Sound effects'),row('particles','Particles'),row('animations','Background animations'),h('div',{class:'row'},button('Back to normal',()=>{Object.assign(c,CHAOS);this.app.save.write();this.app.sound.play('good');this.settings()},{icon:'undo',data:{k:'b-chaos'}}))));
  }
  accessTab(){
    const s=this.set,a=this.more.access,c=this.more.chaos;return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Seeing'),this.flip(a,'marks','Marks for color blindness','Every ball shows its number: solids in a circle, stripes in a square.'),this.flip(a,'big','Bigger text'),this.flip(s,'numbers','Always show ball numbers'),this.flip(s,'flashes','Flashes','Nothing in the game ever flickers fast. Off: no flashes at all.')),
      h('section',{class:'panel'},h('h3',{},'Moving'),this.flip(s,'motion','Reduced motion','Calm cameras, no zooms, no slow motion.',true),this.flip(s,'shake','Camera shake'),this.flip(c,'horror','Horror effects'),this.flip(c,'events','Chaos events')),
      h('section',{class:'panel'},h('h3',{},'Hearing'),this.flip(s,'captions','Captions for sounds'),this.flip(this.more.audio,'clean','Clean music'),h('div',{class:'row'},button('Sound levels',()=>{this.tab='sound';this.settings()},{icon:'speaker'}))),
      h('section',{class:'panel'},h('h3',{},'Hands'),this.choice(this.more.controls,'preset','How you play',Object.entries(PRESETS).map(([k,p])=>[k,p.name]),'Keyboard only: the mouse never moves the aim.'),h('div',{class:'row'},button('Change the keys',()=>{this.tab='keys';this.settings()},{icon:'key'}))));
  }
  saveTab(){
    const s=this.app.save,old=s.before();return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Your save'),h('p',{class:'small'},s.works?'Your money and your things are stored in this browser. Take a copy to move them to another computer.':'This browser does not store anything. Copy your save before you close the page.'),h('div',{class:'row'},button('Copy as text',()=>this.ui.copySave(),{data:{k:'b-copy'}}),button('Paste a save',()=>this.ui.loadSave(),{data:{k:'b-load'}})),h('div',{class:'row'},button('Save as a file',()=>this.toFile(),{data:{k:'b-file'}}),button('Open a file',()=>this.fromFile(),{data:{k:'b-open'}}))),
      h('section',{class:'panel'},h('h3',{},'In this save'),h('dl',{class:'nums'},[['Money','$'+fmt(s.data.coins)],['Things',fmt(Object.keys(KINDS).reduce((n,k)=>n+s.data.owned[k].length,0))],['Achievements',`${Object.keys(this.more.done).length} of ${ACHIEVEMENTS.length}`],['Secrets',`${s.found} of 30`]].map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b)))),old?[h('p',{class:'small'},'A copy of your save from before the Massive Chaos Update is kept, just in case.'),h('div',{class:'row'},button('Copy the old save',()=>this.ui.copySave(old),{data:{k:'b-old'}}))]:null));
  }
  toFile(){const a=h('a',{href:URL.createObjectURL(new Blob([this.app.save.export()],{type:'text/plain'})),download:`pool24z-save-${this.app.save.day()}.txt`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);this.app.say('The file is in your downloads.','good',4)}
  fromFile(){const i=h('input',{type:'file',accept:'.txt,text/plain'});i.addEventListener('change',async()=>{const f=i.files[0];if(!f)return;if(f.size>3e6){this.app.say('That file is too big to be a save.','foul',4);return}this.ui.loadSave(await f.text())});i.click()}

  // ── the keys ──
  keysTab(){
    const c=this.more.controls,K=this.app.keys,lost=K.lost();
    return h('div',{class:'keypage'},h('section',{class:'panel wideset'},this.choice(c,'preset','How you play',Object.entries(PRESETS).map(([k,p])=>[k,p.name]),PRESETS[c.preset].line),this.flip(c,'auto','Aim at a ball when I choose it'),this.flip(c,'hints','Show which keys work right now'),h('div',{class:'row'},button('All keys back to normal',()=>this.resetKeys(),{icon:'undo',data:{k:'b-keys'}}),lost.length?h('p',{class:'small warn',role:'status'},`Without a key: ${lost.slice(0,4).map(a=>a.name).join(', ')}${lost.length>4?' and more':''}.`):h('p',{class:'small'},'Press a key in the list to change it. Esc keeps the old one.'))),
      h('div',{class:'keycols'},GROUPS.map(([g,t])=>h('section',{class:'panel'},h('h3',{},t),this.rows(ACTIONS.filter(a=>a.where===g))))));
  }
  // The fifteen balls take one line each only where they differ from the normal keys
  rows(list){const K=this.app.keys;return h('div',{class:'binds'},list.map(a=>{const k=K.of(a.id),own=!!this.more.controls.binds[a.id];return h('div',{class:'bind'+(own?' own':'')},h('span',{},a.name),own?h('button',{type:'button',class:'undo1',title:'Back to normal','aria-label':`${a.name}: back to ${a.keys.map(label).join(' or ')}`,data:{k:'u-'+a.id},onclick:()=>{K.reset(a.id);this.app.sound.play('click');this.settings()}},icon('undo')):null,h('button',{type:'button',class:'key1'+(k.length?'':' none1'),data:{k:'k-'+a.id},'aria-label':`${a.name}: ${k.map(label).join(' or ')||'no key'}. Change`,onclick:e=>this.wait(a.id,e.currentTarget)},k.length?k.map((x,i)=>[i?h('i',{},'or'):null,h('kbd',{},label(x))]):'no key'))}))}
  wait(id,el){
    this.stopWait();const a=action(id);this.waiting={id,el,old:[...el.childNodes]};el.classList.add('wait');el.replaceChildren('Press a key…');this.app.grabKey=key=>this.got(id,key);this.app.sound.play('move');this.app.say(`${a.name}: press the new key.`,'',6);
    const off=e=>{if(!el.contains(e.target))this.stopWait();removeEventListener('pointerdown',off,true)};addEventListener('pointerdown',off,true);
  }
  stopWait(){const w=this.waiting;this.app.grabKey=null;if(!w)return;this.waiting=null;w.el.classList.remove('wait');if(w.el.isConnected)w.el.replaceChildren(...w.old)}
  async got(id,key){
    const K=this.app.keys,a=action(id);this.app.say('');if(key==='Escape'&&id!=='pause'){this.stopWait();this.app.sound.play('back');return}this.stopWait();if(!/^(Ctrl\+|Alt\+)?.+$/.test(key))return;
    const other=K.bind(id,key);if(other&&other.length){const names=other.map(o=>o.name).join(', ');this.app.sound.play('no');if(!await this.ui.ask({title:`${label(key)} is taken`,text:`It already does this: ${names}. Take the key away from there?`,buttons:[['Take it',true,'main'],['Keep it as it was',false]]})){this.settings();return}K.bind(id,key,{take:true})}else if(other)return;
    this.app.sound.play('good');this.settings();this.app.say(RESERVED.includes(key)?`${label(key)} may belong to your browser. Keep a second key for this.`:`${a.name}: ${label(key)}.`,RESERVED.includes(key)?'foul':'good',4);const e=this.ui.screen.querySelector(`[data-k="k-${id}"]`);e&&e.focus({preventScroll:true});
  }
  async resetKeys(){if(!Object.keys(this.more.controls.binds).length){this.app.say('All keys are normal already.','',2);return}if(await this.ui.ask({title:'All keys back to normal?',text:'Every key you changed goes back.',buttons:[['Back to normal',true,'main'],['Cancel',false]]})){this.app.keys.reset();this.app.sound.play('good');this.settings()}}

  // ── achievements and numbers ──
  cups({back,page}={}){
    if(back)this.back=back;if(page)this.page=page;const ui=this.ui,n=Object.keys(this.more.done).filter(id=>ACHIEVEMENTS.some(a=>a.id===id)).length,go=p=>{this.page=p;this.app.sound.play('move');this.cups()};
    ui.show('cupsroom',[ui.head('Achievements',this.back,h('span',{class:'of'},`${n} of ${ACHIEVEMENTS.length}`)),h('div',{class:'seg tabrow',role:'tablist','aria-label':'Achievements'},[['cups','Achievements'],['nums','Numbers']].map(([k,t])=>h('button',{type:'button',role:'tab',data:{k:'t-'+k},class:this.page===k?'on':'','aria-selected':String(this.page===k),onclick:()=>{go(k);const b=ui.screen.querySelector(`[data-k="t-${k}"]`);if(b&&ui.byKeys)b.focus()}},t))),this.page==='cups'?this.cupList():this.numbers()],{back:this.back});
  }
  cupList(){
    const s=this.app.save,done=this.more.done,tile=a=>{const have=!!done[a.id],hide=a.secret&&!have,at=progressOf(a,s);return h('div',{class:'cupt'+(have?' have':'')+(hide?' hide':''),role:'listitem',tabindex:'0'},icon(have?'cup':hide?'lock':'cup'),h('div',{},h('b',{},hide?'Hidden':a.name),h('p',{},hide?'You will know it when it happens.':a.text),!have&&a.goal>1?h('div',{class:'bar',role:'img','aria-label':`${at} of ${a.goal}`},h('i',{css:`width:${at/a.goal*100}%`})):null,have?h('small',{},new Date(done[a.id]).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})):a.goal>1?h('small',{},`${fmt(at)} of ${fmt(a.goal)}`):null),a.secret?h('em',{},(have?'+':'')+'$'+(hide?'?':a.coins)):null)};
    const open=ACHIEVEMENTS.filter(a=>!a.secret),hid=ACHIEVEMENTS.filter(a=>a.secret),sort=l=>l.slice().sort((a,b)=>!!done[b.id]-!!done[a.id]);return h('div',{class:'cupwrap'},h('div',{class:'cupgrid',role:'list'},open.map(tile)),h('h3',{},'Hidden ones'),h('p',{class:'small'},'They pay between $50 and $250 the first time.'),h('div',{class:'cupgrid',role:'list'},sort(hid).map(tile)));
  }
  numbers(){
    const s=this.app.save,d=s.data,m=this.more,n=m.n,row=l=>h('dl',{class:'nums'},l.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},typeof b==='number'?fmt(b):b))));
    return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Matches'),row([['Racks played',d.stats.racks],['Racks won',d.stats.wins],...RIVALS.map(r=>['Won against '+r.name,d.stats.won[r.id]]),['China Mode racks',d.stats.china],['Crazy runs',d.stats.crazy],['Maps won on',m.wonIn.length]])),
      h('section',{class:'panel'},h('h3',{},'Shots'),row([['Balls potted in matches',d.stats.pots],['Most in a row',d.best.run],['Most with one Crazy shot',d.best.combo],['Bank shots',n.banks||0],['With a lot of spin',n.spins||0],['Shots without the mouse',n.keyshots||0]])),
      h('section',{class:'panel'},h('h3',{},'Everything else'),row([['Money earned','$'+fmt(d.earned)],['Best Crazy run',d.best.crazy],['Best Break Show',d.best.china],['Chaos events seen',n.events||0],['Main events seen',`${mainSeen(m)} of 33`],['Days you came by',m.login.n],['Secrets found',`${s.found} of 30`]])));
  }

  // ── credits ──
  credits({back}){
    const ui=this.ui;ui.show('credits',[ui.head('Credits',back,h('span',{})),h('div',{class:'panel'},h('h3',{},"pool24z, a game of Berb's Games"),h('p',{},`${GAME.update}. Version ${GAME.version} ${GAME.stage}, revision ${GAME.rev}.`),h('h3',{},'Made for this game'),h('p',{},'The table, the balls, all 35 maps, the people, the tiger and the sound effects are drawn and calculated by the game itself. There are no photos and no recordings of real people in it.'),
      h('h3',{},'24Z FM'),h('p',{},'The soundtrack was chosen and supplied by Berb’s Games: '+TRACKS.filter(t=>!t.hidden||this.more.heard.idk).map(t=>t.name).join(', ')+'.'),h('h3',{},'Not the real ones'),h('p',{},'The famous guest, the ice cream place and everybody else in China Mode are parodies with made-up lines. Nobody who appears here said these things, and no person or company is connected with this game or has approved it.'),h('p',{},'Money in this game is only play money. It cannot be bought and is worth nothing outside.'),h('h3',{},'Thank you'),h('p',{},'To everybody who ever held a cue the wrong way round.'))],{back});
  }
}
