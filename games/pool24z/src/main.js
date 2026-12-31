// Starts the game.
import {App} from './app.js';

// The menu of the website runs the game in a frame, and wants to hear that it is there. Opened by its own address, the game takes
// the same turn that the menu takes for it, or waits for it. So the website never loads a backup underneath a running game.
function sayHello(){
  if(parent!==window){parent.postMessage({berb:'hello',game:'pool24z'},'*');return}
  const turn=()=>navigator.locks&&navigator.locks.request('berbs.games.play.pool24z',()=>new Promise(go=>addEventListener('pagehide',go,{once:true}))).catch(()=>{});
  turn();addEventListener('pageshow',e=>{if(e.persisted)turn()});
}

export function begin(o={}){
  sayHello();
  const app=new App(document.getElementById('table'),document.getElementById('ui'),o);app.boot().catch(e=>{console.error(e);app.noPicture(e)});return app;
}
