// Mouse, trackpad, finger and keyboard. It only says what the hands do; the running mode (app.stage) decides what it means.
// What a key means is looked up in keys.js, so everybody can change it.
import {spell} from './keys.js';
// A stage may have: hover(p), down(p), drag(p), up(p), drop(), key(event), keyup(event). p: x, y, dx, dy, touch, sx, sy (start)
export class Hands{
  constructor(app,el){
    this.app=app;this.el=el;this.held=new Set();this.p={x:innerWidth/2,y:innerHeight/2,dx:0,dy:0,touch:false,sx:0,sy:0,down:false,inside:false};this.id=null;
    const p=this.p,at=e=>{p.dx=e.clientX-p.x;p.dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.touch=e.pointerType==='touch';p.shift=e.shiftKey},stage=()=>app.stage;
    el.addEventListener('pointerdown',e=>{
      if(e.button>0||this.id!==null)return;app.sound.unlock();at(e);p.dx=p.dy=0;p.sx=p.x;p.sy=p.y;p.down=true;this.id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();const s=stage();s&&s.down&&s.down(p);e.preventDefault();
    });
    el.addEventListener('pointermove',e=>{if(this.id!==null&&e.pointerId!==this.id)return;p.inside=true;at(e);const s=stage();if(!s)return;if(p.down)s.drag&&s.drag(p);else if(!p.touch)s.hover&&s.hover(p)});
    el.addEventListener('pointerup',e=>{if(e.pointerId!==this.id)return;at(e);this.id=null;p.down=false;const s=stage();s&&s.up&&s.up(p)});
    el.addEventListener('pointercancel',()=>this.drop());el.addEventListener('pointerleave',()=>{p.inside=false});el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('wheel',e=>{const s=stage();if(s&&s.wheel){s.wheel(e.deltaY);e.preventDefault()}},{passive:false});
    addEventListener('keydown',e=>{
      const typing=e.target&&e.target.matches&&e.target.matches('textarea,input:not([type=range]):not([type=checkbox]),select'),k=e.key.length===1?e.key.toLowerCase():e.key,say=spell(e);
      if(app.grabKey&&say&&say!=='Shift'){app.grabKey(say);e.preventDefault();return}   // the settings wait for a new key
      // with Ctrl or Alt only what the game really uses there; everything else belongs to the browser
      if(e.ctrlKey||e.metaKey||e.altKey){const s=app.stage,a=!typing&&!app.ui.open&&s&&s.places&&app.keys.find(say,s.places());if(a){app.sound.unlock();s.perform(a,e);e.preventDefault()}return}
      app.sound.unlock();if(!typing){this.held.add(k);app.keys.down(say)}if(app.key(e,k,typing,say))e.preventDefault();
    });
    addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;this.held.delete(k);app.keys.up(spell(e)||k);if(k==='Shift')app.keys.up('Shift');const s=stage();if(s&&s.keyup)s.keyup(e,k)});
    addEventListener('blur',()=>this.drop());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.drop()});
  }
  // The window lost the pointer or the focus: nothing may be shot by that
  drop(){this.id=null;this.p.down=false;this.held.clear();this.app.keys.clear();const s=this.app.stage;s&&s.drop&&s.drop()}
}
