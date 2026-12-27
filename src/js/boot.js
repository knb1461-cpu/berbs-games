// The loading screen. The bar follows the real page load, with a short minimum so the duck gets to run.
(()=>{
  const boot=$('#boot');
  if(root.dataset.boot==='skip'){boot.remove();return}
  const LINES=['Waking up the duck...','Feeding the pigs...','Hiding the red button...','Polishing the grapes...','Counting the stars twice...','Untangling the bikes...'];
  const lines=[LINES[0],...LINES.slice(1).sort(()=>Math.random()-.5).slice(0,2)];
  const started=performance.now(),line=$('#bootLine');
  let loaded=false,over=false,step=0;
  pageReady.then(()=>{loaded=true});
  const timer=setInterval(()=>{
    const t=performance.now()-started;
    const p=Math.min(loaded?1:.72,t/1500);
    boot.style.setProperty('--p',p.toFixed(3));
    const n=Math.min(lines.length-1,Math.floor(t/560));
    if(n!==step){step=n;line.textContent=lines[n]}
    if(p>=1&&t>1850)finish();
  },90);
  function finish(){
    if(over)return;
    over=true;clearInterval(timer);
    try{sessionStorage.setItem('berbs.games.booted','1')}catch{}
    document.removeEventListener('keydown',skip,true);
    boot.classList.add('bye');setTimeout(()=>boot.remove(),520);
  }
  function skip(e){
    if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'))return;
    if(e.type==='keydown'){e.preventDefault();e.stopPropagation()}
    finish();
  }
  boot.addEventListener('click',skip);
  document.addEventListener('keydown',skip,true);
})();
