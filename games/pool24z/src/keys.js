// The keyboard: every action, the keys it starts with, what somebody changed, and which two actions fight over one key.
// A key is written the way people say it: 'a', 'Shift+1', 'Ctrl+z', 'Space', 'F1'. Works without a browser.

// where: game (at the table), practice, china (also Crazy), learn, menu, all (everywhere). hold: it works as long as the key is down.
const A=(id,where,name,keys,o={})=>({id,where,name,keys,...o});
export const ACTIONS=[
  A('aimLeft','game','Turn the aim left',['a'],{hold:true}),A('aimRight','game','Turn the aim right',['d'],{hold:true}),
  A('powerUp','game','More power',['w'],{hold:true}),A('powerDown','game','Less power',['s'],{hold:true}),
  A('shoot','game','Hold to charge, let go to shoot',['Space']),A('shootBar','game','Shoot with the power on the bar, or confirm',['Enter']),
  A('fine','game','Precision aiming (hold)',['Shift'],{hold:true}),
  A('tiltUp','game','Raise the back of the cue',['q'],{hold:true}),A('tiltDown','game','Lower the back of the cue',['e'],{hold:true}),
  A('spinUp','game','Topspin',['ArrowUp'],{hold:true}),A('spinDown','game','Backspin',['ArrowDown'],{hold:true}),A('spinLeft','game','Left spin',['ArrowLeft'],{hold:true}),A('spinRight','game','Right spin',['ArrowRight'],{hold:true}),
  A('spinReset','game','Spin back to the middle',['x']),A('pin','game','Keep the spin after the shot',['Shift+x']),
  A('view','game','Next camera',['c']),A('overhead','game','Overhead camera',['v']),A('inspect','game','Look at the remaining balls',['b']),
  A('next','game','Next ball (or next pocket for the 8)',['Tab']),A('prev','game','Ball before (or pocket before)',['Shift+Tab']),
  ...Array.from({length:9},(_,i)=>A('ball'+(i+1),'game','Choose ball '+(i+1),[String(i+1)],{ball:i+1})),...Array.from({length:6},(_,i)=>A('ball'+(i+10),'game','Choose ball '+(i+10),['Shift+'+(i+1)],{ball:i+10})),
  A('ball0','game','Choose the cue ball',['0'],{ball:0}),
  A('reset','game','Reset the preparation of the shot',['r']),A('guide','game','Aiming line: full, short, off',['h']),A('touch','game','Touch something in the room',['f']),A('pause','game','Pause',['Escape']),
  A('camLeft','game','Turn the camera left',['j'],{hold:true}),A('camRight','game','Turn the camera right',['l'],{hold:true}),A('camUp','game','Raise the camera',['i'],{hold:true}),A('camDown','game','Lower the camera',['k'],{hold:true}),
  A('zoomIn','game','Zoom in',['+','=']),A('zoomOut','game','Zoom out',['-']),A('camReset','game','Camera back to normal',['Home']),
  A('chaos','china','Chaos events on or off',['g']),A('cinema','china','Cinematic camera',['z']),A('memes','china','Meme captions on or off',['u']),A('npcs','china','Background people on or off',['t']),
  A('remove','practice','Take the chosen ball away',['Delete','Backspace']),A('spawn','practice','Put a new ball on the table',['Insert','Shift+i']),A('undo','practice','Undo',['Ctrl+z']),A('redo','practice','Redo',['Ctrl+y']),
  A('tableReset','practice','Rack the table again',['Ctrl+r','Shift+r']),A('edit','practice','Move balls, or shoot again',['Shift+b']),A('circle','practice','A circle for the cue ball',['Shift+t']),
  A('showMe','learn','Show me',['Shift+h']),
  A('mute','all','Music on or off',['m']),A('muteAll','all','All sound on or off',['Shift+m']),A('track','all','Next radio track',['n']),A('music','all','Pause or play the music',['p']),
  A('help','all','All keys',['F1','?']),A('settings','all','Settings',['F2','Shift+o']),A('shop','all','Shop',['F3','Shift+p']),A('maps','all','Maps',['F4','Shift+l']),A('full','all','Full screen',['Shift+f'])
];
export const GROUPS=[['game','At the table'],['china','Crazy and China Mode'],['practice','Practice'],['learn','Tutorial'],['all','Everywhere']];
export const action=id=>ACTIONS.find(a=>a.id===id);
// Which two places are open at the same time? Only then one key cannot do two things.
const meet=(a,b)=>a===b||a==='all'||b==='all'||a==='game'||b==='game';
// Keys a browser or a system keeps for itself. They may be used, but never as the only way.
export const RESERVED=['Ctrl+r','Ctrl+w','Ctrl+t','Ctrl+n','F5','F11','F12'];
export const PRESETS={both:{name:'Mouse and keyboard',line:'The mouse aims, and every key works too.'},keyboard:{name:'Keyboard only',line:'The mouse never moves the aim.'}};

const SHOW={Space:'Space',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Escape:'Esc',Delete:'Del',Insert:'Ins',Backspace:'Backspace'};
export const label=key=>key.split('+').filter((p,i,l)=>p||i===l.length-1).map(p=>SHOW[p]||(p===''?'+':p.length===1?p.toUpperCase():p)).join(' + ');
// What was pressed, as text. Digits come from their place on the keyboard, because Shift turns them into other signs.
export function spell(e){
  let k=e.key;const d=/^(?:Digit|Numpad)([0-9])$/.exec(e.code||'');if(d)k=d[1];else if(k===' ')k='Space';else if(k&&k.length===1)k=k.toLowerCase();
  if(!k||k==='Control'||k==='Alt'||k==='Meta'||k==='Dead'||k==='Unidentified')return '';if(k==='Shift')return 'Shift';
  const sign=k.length===1&&!/[a-z0-9]/.test(k);return (e.ctrlKey||e.metaKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey&&!sign?'Shift+':'')+k;
}
const KEY=/^(Ctrl\+)?(Alt\+)?(Shift\+)?(.|[A-Z][A-Za-z0-9]{1,15})$/;
export const valid=key=>typeof key==='string'&&KEY.test(key);
// Only real changes of real actions are kept
export function tidyKeys(raw){const out={};if(raw&&typeof raw==='object')for(const a of ACTIONS){const l=raw[a.id];if(Array.isArray(l)){const k=[...new Set(l.filter(valid))].slice(0,3);if((k.length||!l.length)&&k.join()!==a.keys.join())out[a.id]=k}}return out}

export class Keys{
  constructor(get,put){this.get=get;this.put=put;this.held=new Set()}        // get(): {preset, binds}, put(): store it
  of(id){return this.get().binds[id]||action(id).keys}
  label(id){const k=this.of(id)[0];return k?label(k):'no key'}
  // Which action does this key start here? places: what is open right now, the closest first
  find(key,places){
    if(!key)return null;for(const k of key.includes('Shift+')&&!key.includes('Ctrl+')?[key,key.replace('Shift+','')]:[key])for(const p of places)for(const a of ACTIONS)if(a.where===p&&this.of(a.id).includes(k))return a;return null;
  }
  down(key){const k=key.replace(/^(Ctrl\+|Alt\+|Shift\+)+(?=.)/,'');this.held.add(k||key)}
  up(key){const k=key.replace(/^(Ctrl\+|Alt\+|Shift\+)+(?=.)/,'');this.held.delete(k||key)}
  clear(){this.held.clear()}
  // Is a key of this action held down?
  is(id){if(!this.held.size)return false;for(const k of this.of(id))if(this.held.has(k.replace('Shift+','')))return true;return false}
  axis(a,b){return (this.is(b)?1:0)-(this.is(a)?1:0)}
  // Everything else that already uses this key in a place that is open at the same time
  conflicts(id,key){const me=action(id);return ACTIONS.filter(a=>a.id!==id&&meet(a.where,me.where)&&!(a.where==='game'&&me.where==='game'&&a.ball!==undefined&&a.ball===me.ball)&&this.of(a.id).includes(key))}
  // take: the other action gives the key away. Gives back the actions that are in the way, or null if it is done.
  bind(id,key,{take=false}={}){
    if(!valid(key))return [];const all=this.get(),other=this.conflicts(id,key);if(other.length&&!take)return other;
    for(const a of other){const rest=this.of(a.id).filter(k=>k!==key);all.binds[a.id]=rest.length?rest:[]}const now=this.of(id);all.binds[id]=[key,...now.slice(1).filter(k=>k!==key)];if(all.binds[id].join()===action(id).keys.join())delete all.binds[id];this.put();return null;
  }
  reset(id=null){const all=this.get();if(id)delete all.binds[id];else all.binds={};this.put()}
  // Actions nobody can reach any more
  lost(){return ACTIONS.filter(a=>!this.of(a.id).length)}
}
