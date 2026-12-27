'use strict';
const {sleep}=require('./driver.cjs');
// Plays SF Wheelie Life through its own buttons and keys.
const up=p=>p.gameUp("[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.dataset.act)");
async function act(p,a,wait=350){for(let i=0;i<25;i++){if(await p.game("(()=>{const x=[...document.querySelectorAll('[data-act]')].find(b=>b.offsetParent&&b.dataset.act==="+JSON.stringify(a)+");if(!x)return false;x.click();return true})()")){await sleep(wait);return}await sleep(120)}throw Error('no '+a+' button')}
async function ride(p,ms=1300){
  await up(p);
  if(await p.game("!![...document.querySelectorAll('[data-act]')].find(b=>b.offsetParent&&b.dataset.act==='pc:School')"))await act(p,'pc:School',500);
  await act(p,'play');await act(p,'roam',700);
  await p.eval("document.querySelector('iframe').focus();1");await p.key('w',{hold:ms});
}
const save=(p,k='sfwl.save.2')=>p.eval("JSON.parse(localStorage.getItem('"+k+"')||'null')");
module.exports={up,act,ride,save};
