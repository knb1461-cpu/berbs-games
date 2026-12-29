// Starts the game.
import {App} from './app.js';

export function begin(o={}){
  const app=new App(document.getElementById('table'),document.getElementById('ui'),o);app.boot().catch(e=>{console.error(e);app.noPicture(e)});return app;
}
