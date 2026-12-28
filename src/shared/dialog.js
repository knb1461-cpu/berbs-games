// The box that asks something. The website and the admin dashboard share it; the <dialog id="ask"> is in both templates.
const ask=$('#ask');
// A tap outside a dialog closes it.
const closeOutside=d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(d.dataset.must!=='yes'&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
});
closeOutside(ask);
ask.addEventListener('cancel',e=>{if(ask.dataset.must==='yes')e.preventDefault()});
// A yes or no question. Resolves with true only when the yes button was pressed.
const question=(title,html,yes='OK')=>dialog({title,html,yes}).then(v=>v!==null);
// The same box with fields in it. Resolves with their values, or with null when it was called off.
//   run(values)  may do the work and answer with a sentence; then the box stays open and shows it
//   must         no way out except the yes button: for things that are shown only once
//   ready(box)   runs when the box is on screen
//   risky        a red yes button, for things that cannot be undone
let boxes=Promise.resolve(),closeAsk=()=>{};   // closeAsk() takes the open box away, whatever it says
function dialog(options){const mine=boxes.then(()=>showBox(options));boxes=mine.catch(()=>{});return mine}
function showBox({title,html,yes='OK',no='Cancel',run=null,must=false,wide=false,risky=false,ready=null}){
  $('#askTitle').textContent=title;$('#askBody').innerHTML='<form id="askForm" novalidate>'+html+'</form><p class="wrong" id="askWrong" role="alert" hidden></p>';
  const good=$('#askYes'),bad=$('#askNo'),form=$('#askForm'),wrong=$('#askWrong');
  good.textContent=yes;good.disabled=false;good.classList.toggle('risky',risky);bad.textContent=no;bad.hidden=must||!no;
  ask.dataset.must=must?'yes':'no';ask.classList.toggle('wide',wide);
  return new Promise(done=>{
    let answer=null,busy=false,gone=false;
    // The browser reports a closed box only when it draws the next picture, and a tab in the background draws none. What
    // stood in the box may be secret, so that goes right away.
    const finish=()=>{
      gone=true;ask.removeEventListener('close',end);ask.dataset.must='no';closeAsk=()=>{};
      if(ask.open)ask.close();
      $('#askBody').replaceChildren();done(answer);
    };
    const go=async()=>{
      if(busy)return;
      const values=Object.fromEntries(new FormData(form));let problem='';
      if(run){
        busy=true;good.disabled=true;wrong.hidden=true;ask.dataset.must='yes';
        try{problem=await run(values)||''}catch(e){problem=Api.why(e)}
        if(gone)return;
        busy=false;good.disabled=false;ask.dataset.must=must?'yes':'no';
      }
      if(problem){wrong.textContent=problem;wrong.hidden=false;const first=form.querySelector('input:not([type=radio],[type=checkbox])');if(first)first.focus();return}
      answer=values;finish();
    };
    form.onsubmit=e=>{e.preventDefault();go()};
    good.onclick=go;bad.onclick=()=>{if(!busy)finish()};
    // Closed by a key, or by a tap next to it. When a box is open, the report is a late one about the box before.
    // Pressing Escape twice closes any dialog, whatever the page says. One that must be answered opens again.
    const end=()=>{
      if(ask.open)return;
      if(must||busy)ask.showModal();else finish();
    };
    ask.addEventListener('close',end);
    closeAsk=finish;
    ask.showModal();
    if(ready)ready(form);
    const field=form.querySelector('input:not([type=radio],[type=checkbox])');
    (field||(must?good:bad)).focus({preventScroll:true});ask.scrollTop=0;   // a long box starts at its top
  });
}
