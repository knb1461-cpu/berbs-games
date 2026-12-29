'use strict';
// Two test drivers for Drift RNG!. They run inside the game and steer the way a gamepad does (turn, gas, brake, handbrake),
// with the game's real physics, only without waiting for the clock. And a monkey that presses anything it can find.
const code=()=>{
  const bot=window.bot={};let stuck=0;
  const rest=()=>{padTurn=padGas=padBrake=0;padHand=false};
  // A car with the same grade of parts everywhere: 0 stock, 3 racing.
  bot.car=(id,tier=0)=>{data.owned[id]=1;data.id=id;data.builds[id]=stock(id);current().parts=current().parts.map(()=>tier);data.damage[id]=[0,0,0,0];rebuild()};
  // Drives a race. skill: how much sideways speed it dares in the corners (9 careful, 14 good, 20 very good).
  bot.race=(k,level,skill=11,max=240)=>{
    data.passes=[...new Set([...data.passes,'ridge'])];data.plus.beat[k]=3;if(race)leaveRace();closeAll();startRace(k,level);
    const r=race,plan=pace(r.path,skill,200,30);startIn=0;let t=0,crashes=0,was=0;
    while(race===r&&t<max){
      const ahead=Math.min(r.path.length-1,r.i+Math.max(2,Math.round(v.speed*.62/STEP))),[X,Z]=r.path[ahead],way=v.speed>3?Math.atan2(v.vx,-v.vz):v.yaw,err=angle(Math.atan2(X-v.x,-(Z-v.z))-v.yaw-mix(0,angle(way-v.yaw),.35)),goal=Math.min(...plan.slice(r.i,r.i+3));
      padTurn=clamp(err*3,-1,1);padGas=v.speed<goal?1:0;padBrake=v.speed>goal*1.08?1:0;physics(.01);t+=.01;if(v.impact>.3&&was<=.3)crashes++;was=v.impact;
    }
    rest();const out={won:!!summary?.won,time:Math.round(t*10)/10,crashes};closeAll();return out;
  };
  bot.rival=(k,level)=>{const c=courses[k],r=c.rivals[level],V=pace(c.path(),r[4],r[5],r[6]);let t=0;for(let i=1;i<V.length;i++)t+=STEP/((V[i]+V[i-1])/2);return Math.round(t*10)/10};
  // The line for sliding in every event.
  const lines={0:[[0,100],[0,0],[130,0],[130,130],[0,130]],3:[[130,-44],[130,-260],[260,-260],[260,0],[130,0]],4:[[260,299],[260,130],[390,130],[390,390],[260,390]],8:[[390,-239],[390,-390],[260,-390],[260,-260]],12:[[0,-366],[0,390],[130,390],[130,-390],[0,-390]]},joint={0:130,3:0,4:390,8:-260,12:-390};
  const line=i=>{
    const back=[...passRoad].reverse(),city=(from,to)=>evenly([[520,from],[520,to],[590,to]]);
    if(i===6)return [...evenly(passRoad.slice(passRoad.findIndex(p=>p[0]>625))),...city(-260,260),...evenly(passRoad.slice(6))];
    if(i===14)return [...evenly(back.slice(back.findIndex(p=>p[0]>578))),...city(260,-260),...evenly(back.slice(6))];
    if(!lines[i]){const o=locations[i],[X,Z]=o.zone,out=[[o.tx,o.tz]];for(let k=0;k<900;k++){const a=k*TAU/64,r=33+12*sin(a*2.37);out.push([X+r*sin(a),Z+r*cos(a)])}return evenly(out)}
    const [first,...others]=lines[i],all=[first];for(let lap=0;lap<6;lap++)all.push(...others,[first[0],joint[i]]);
    return streetCourse(all.filter((p,q)=>!q||p[0]!==all[q-1][0]||p[1]!==all[q-1][1]));
  };
  // Slides from side to side through an event. swing: the angle, flip: seconds to each side, room: meters from the middle.
  bot.slide=(i,{swing=.62,flip=1.15,room=4.2}={})=>{
    data.passes=['ridge',4,6,13,14];if(event)exitActivity();closeAll();startEvent(i);startIn=0;
    const e=event,path=line(i);let side=1,timer=0,at=0,t=0;
    while(event===e&&t<200){
      at=along(path,v.x,v.z,at,20)[0];const h=heading(path,Math.min(path.length-1,at+Math.max(1,Math.round(v.speed*.28/STEP)))),now=heading(path,at),off=(v.x-path[at][0])*cos(now)+(v.z-path[at][1])*sin(now),turn=angle(heading(path,Math.min(path.length-1,at+4))-now);
      timer+=.01;if(abs(turn)>.35){side=Math.sign(turn);timer=Math.min(timer,flip*.5)}else if(side*off>room||timer>flip){side=-side;timer=0}
      const err=angle(h+side*swing*(abs(turn)>.35?.75:1)-clamp(off*.05,-.35,.35)-v.yaw);
      padTurn=clamp(err*3,-1,1);padGas=v.speed<24?1:.15;padBrake=0;padHand=v.speed>9&&v.slip<13&&abs(err)>.25;
      if(v.speed<1&&t>2&&++stuck>120){recover();stuck=0;at=along(path,v.x,v.z,at,60)[0]}
      physics(.01);t+=.01;
    }
    rest();const out=summary?.points||0;closeAll();return out;
  };
  // Random buttons, fields, keys and driving. Says what broke, and what was pressed right before.
  bot.monkey=(seed,turns)=>{
    let a=seed;const luck=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=l=>l[Math.floor(luck()*l.length)],real=Math.random;Math.random=luck;
    const bad=[],did={},last=[],pages=['phone','races','awards','map','packs','garage','custom','parts','drift','jobs','bank','saves','codes','board','settings','profile','messages','event','photo','camera'];
    const say=x=>{if(bad.length<6)bad.push(x+'   after: '+last.slice(-7).join(' > '))},count=k=>did[k]=(did[k]||0)+1,shown=(sel,no)=>[...document.querySelectorAll(sel)].filter(e=>e.offsetParent&&!(no&&no.test(e.dataset.act||'')));
    const check=()=>{
      if(![v.x,v.z,v.yaw,v.vx,v.vz,v.speed].every(Number.isFinite))say('the car is nowhere');else if(v.x<-40||v.x>830||abs(v.z)>430)say('the car left the town: '+[v.x,v.z].map(round));
      let ok=false;try{ok=validBackup(JSON.parse(JSON.stringify(data)))}catch(e){say('checking the save: '+e.message)}if(!ok)say('the save is not valid any more');
      if(!(data.money>=0))say('money '+data.money);if([!!event,!!race,!!job].filter(Boolean).length>1)say('two activities at once');if(!Number.isFinite(run.score))say('score '+run.score);
      const wrong=/.{0,30}(undefined|NaN|\[object|Infinity).{0,30}/s.exec($('overlay').innerText+$('hud').innerText);if(wrong)say('text: '+wrong[0].replace(/\s+/g,' '));
    };
    let crashed='';const hear=e=>crashed=e.message;addEventListener('error',hear);
    for(let i=0;i<turns&&bad.length<6;i++){
      const r=luck();crashed='';
      try{
        if(r<.55){
          if(!mode&&!phone){const m=pick(pages);last.push('open '+m);openApp(m)}
          const b=pick(shown('#overlay button:not([disabled]),#lens button',/^(export|restore|shot:save)/));if(b){const n=b.dataset.act||b.dataset.go;last.push(n);count(n.split(':')[0]);b.click()}
        }else if(r<.63){
          const f=pick(shown('#overlay input:not([type=file]),#overlay select'));
          if(f){
            last.push('field '+(f.id||f.type));count('field');
            if(f.type==='checkbox')f.click();else{f.value=f.type==='range'?+f.min+luck()*(f.max-f.min):f.type==='color'?'#'+Math.floor(luck()*16777216).toString(16).padStart(6,'0'):f.options?pick([...f.options]).value:pick(['','Zed','<b>x</b>','A very long name that goes on','日本','  ']);f.dispatchEvent(new Event('input',{bubbles:true}))}
            if(f.type==='text'&&luck()<.5)f.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true}));
          }
        }else if(r<.72){
          const c=pick(['KeyG','KeyM','KeyP','Escape','KeyE','KeyR','KeyC','KeyN','KeyK','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Space','Digit1','KeyL']);last.push('key '+c);count('key');
          (document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c,bubbles:true}));
        }else{
          if(mode||phone)closeAll();last.push('drive');count('drive');if(luck()<.6)startIn=0;padTurn=luck()<.4?0:luck()*2-1;padGas=luck()<.8?1:0;padBrake=luck()<.15?1:0;padHand=luck()<.2;
          for(let k=60+Math.floor(luck()*500);k&&!mode;k--)physics(.01);if(luck()<.3)renderWorld(.016,simTime);if(luck()<.3)hud(simTime);rest();
        }
      }catch(e){say('crash: '+e.message)}
      if(crashed)say('error: '+crashed);if(reel&&luck()<.5)endReel();check();
    }
    removeEventListener('error',hear);Math.random=real;closeAll();return {bad,did};
  };
};
module.exports='('+code+')();';
