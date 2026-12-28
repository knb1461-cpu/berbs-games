// Website settings: who can join, cloud saving, the feedback box, the featured games and what the duck says.
const PLACES=6;   // that many games can be featured
let picks=null;   // the featured games while they are being chosen, in their order

const playable=()=>CATALOG.games.filter(g=>g.launch);
const pickButtons=()=>playable().map(g=>{const n=picks.indexOf(g.id);return '<button type="button" class="pill" data-pick="'+g.id+'" aria-pressed="'+(n>=0)+'" aria-current="'+(n>=0)+'">'+(n>=0?'<b>'+(n+1)+'</b> ':'')+escText(g.title)+'</button>'}).join('');
const choice=(name,label,text,options,value)=>'<fieldset class="row"><legend>'+label+'<small>'+text+'</small></legend><div class="seg">'+options.map(([id,word])=>'<label><input type="radio" name="'+name+'" value="'+id+'"'+(id===value?' checked':'')+'><span>'+word+'</span></label>').join('')+'</div></fieldset>';
PANELS.website={
  title:'Website',text:'Switches for the whole website. They count right away.',
  html(){
    const s=data.settings,yes=[['on','On'],['off','Off']];picks=s.featured.filter(id=>playable().some(g=>g.id===id));
    return '<form id="site" novalidate><section class="pane"><h2>Accounts</h2>'+choice('signups','New accounts','Off means nobody can join. Everybody who has an account can still sign in.',yes,s.signups?'on':'off')+
      choice('saving','Cloud saving','Off is for repairs. Saves then wait on the players\' own computers and go up later.',yes,s.saving?'on':'off')+
      choice('feedback','Feedback box','Who can send bug reports and ideas.',[['everyone','Everyone'],['accounts','With account'],['off','Off']],s.feedback)+'</section>'+
      '<section class="pane"><h2>Home page</h2><fieldset class="field first"><legend>Featured games</legend><p class="fine first">Click them in the order you want, '+PLACES+' at most. With none picked, the website chooses.</p><div class="pills" id="picks">'+pickButtons()+'</div></fieldset>'+
      textField('duck','What the duck says first',s.duck,120,'placeholder="Empty: the duck thinks of something"')+'</section>'+WRONG+'<div class="btn-row"><button type="submit" class="btn go">Save</button></div></form>';
  },
  ready(){
    $('#picks').onclick=e=>{
      const b=e.target.closest('[data-pick]');if(!b)return;
      const id=b.dataset.pick;
      if(picks.includes(id))picks=picks.filter(x=>x!==id);
      else if(picks.length>=PLACES){tell(PLACES+' is the most. Take one off first.');return}
      else picks=[...picks,id];
      $('#picks').innerHTML=pickButtons();$('#picks [data-pick='+id+']').focus({preventScroll:true});
    };
    onForm($('#site'),async v=>{
      const r=await boss('admin.settings.set',{settings:{signups:v.signups==='on',saving:v.saving==='on',feedback:v.feedback,featured:picks,duck:v.duck.trim()}});
      data.settings=r.settings;refresh('website');tell('Saved. The website follows within a few minutes.',3600);
    });
  }
};
