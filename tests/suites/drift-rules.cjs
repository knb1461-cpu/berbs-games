'use strict';
// Drift RNG! by numbers: chances that are true, races and events that can be won, places that can be reached, saves that
// stay whole. The game's own clock stands still here. The tests call its physics themselves, much faster than real time.
const {launch,suite,BASE}=require('../driver.cjs'),bot=require('../drift-bot.cjs'),{Rules}=require('../server.cjs');
(async()=>{
  const b=await launch(),t=suite('Drift RNG!: rules');
  try{
    const p=await b.open(BASE+'#drift-rng',[900,560]);await p.gameUp("typeof save==='function'&&!!activeCar");
    const g=code=>p.game(code),json=async code=>JSON.parse(await p.game('JSON.stringify('+code+')'));
    await g(bot+`
      window.requestAnimationFrame=()=>0;window.realLuck=Math.random;window.realDay=Date.prototype.toLocaleDateString;
      // The same luck on every run.
      window.luck=n=>{let a=n;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
      window.setDay=d=>{Date.prototype.toLocaleDateString=d?()=>d:realDay;listed=null};
      // A new player. The challenges of the day are off, because on some days they would pay into the other tests.
      window.fresh=()=>{if(race)leaveRace();if(event)exitActivity();closeAll();data=withPlus(initial());job=null;summary=null;run=blankRun();seen.clear();stopCar(-3.25,182,0);rebuild();data.plus.day=today();listed=[]};
      fresh();1`);

    await t('packs: the chances are the ones on the cards',async()=>{
      const n=await json("(()=>{luck(7);const n=[0,0,0,0,0];for(let i=0;i<60000;i++)n[rollRank()]++;Math.random=realLuck;return n.map(x=>x/600)})()"),odds=await json('odds');
      t.same(odds.reduce((a,b)=>a+b,0),100,'together');n.forEach((x,i)=>t.ok(Math.abs(x-odds[i])<.6,'rank '+(i+1)+': '+x.toFixed(2)+'% instead of '+odds[i]+'%'));return n.map(x=>x.toFixed(1)+'%').join(' ');
    });
    await t('packs: 300 packs, every car and part arrives, and the reel shows exactly the saved prize',async()=>{
      t.same(await json(`(()=>{fresh();luck(11);data.rolls=300;const bad=[];let ups=0;openApp('packs');
        for(let i=0;i<300;i++){
          const own=[...data.owned],parts=data.parts.map(p=>[...p]),region=i%3;control('pack:'+region);control('drop');
          const g=data.pending,saved=JSON.parse(localStorage.getItem(key));
          if(!g||Math.floor(g.id/5)!==region)bad.push(i+' wrong pack');if(JSON.stringify(saved.pending)!==JSON.stringify(g))bad.push(i+' not saved');
          if(!reel||reel.cards[34]!==g.id)bad.push(i+' reel shows another car');if(reel.cards.some(c=>Math.floor(c/5)!==region))bad.push(i+' cars of another pack');
          if(data.owned[g.id]!==own[g.id]+1||data.owned.reduce((a,b)=>a+b)!==own.reduce((a,b)=>a+b)+1)bad.push(i+' car');if(data.parts[g.part][g.t]!==parts[g.part][g.t]+1)bad.push(i+' part');
          if(g.dup!==own[g.id]>0||g.spare!==parts[g.part][g.t]>0)bad.push(i+' spare');if(data.rolls!==299-i)bad.push(i+' count '+data.rolls);
          control('reel');const money=data.money;control(g.dup&&i%2?'gift:2':'gift:0');if(g.dup&&i%2){ups++;if(data.money!==money+Math.floor(prices[cars[g.id].rank]*.27)||data.owned[g.id]!==own[g.id])bad.push(i+' sale')}if(data.pending)bad.push(i+' still pending')
        }
        const before=JSON.stringify(data.owned);control('drop');if(JSON.stringify(data.owned)!==before)bad.push('a pack without a pack');
        Math.random=realLuck;closeAll();return [bad.slice(0,6),ups>20,data.owned.filter(Boolean).length]})()`),[[],true,15]);
    });
    await t('cars: all 15 have their own side view, and no build has a hole in it',async()=>{
      t.same(await json(`(()=>{luck(3);const bad=[],load=Mesh.prototype.load,made=[];let now='';
        Mesh.prototype.load=function(...a){if(now&&(!this.v.length||this.v.some(x=>!Number.isFinite(x))))bad.push(now);return load.apply(this,a)};
        const pick=n=>Math.floor(Math.random()*n);
        for(const c of cars)for(let i=0;i<14;i++){const b=stock(c.id);if(i)Object.assign(b,{wing:pick(4),bumper:pick(3),skirts:pick(3),diffuser:pick(3),hood:pick(3),livery:pick(4),decals:pick(3),wheels:pick(5),tread:pick(4),exhaust:pick(3),finish:pick(3),tint:pick(101),parts:b.parts.map(()=>pick(4))});now=c.name+' '+i;makeCar(c.id,b,i%3===2?[pick(66),pick(66),pick(66),pick(66)]:undefined,i%5===4,'catalog').free()}
        Mesh.prototype.load=load;Math.random=realLuck;return [bad.slice(0,5),new Set(sides.map(s=>s.join())).size,sides.length,eyes.length]})()`),[[],15,15,15]);
    });

    await t('the town: every place, cat, delivery and race line can be reached by car',async()=>{
      const r=await json(`(()=>{fresh();data.passes=['ridge'];const G=.5,X0=-24,Z0=-410,W=Math.round((800-X0)/G),H=Math.round(820/G),free=new Uint8Array(W*H).fill(1),r=.95;
        for(const o of walls){const a=Math.max(0,Math.floor((o.x-o.w-r-X0)/G)),b=Math.min(W-1,Math.ceil((o.x+o.w+r-X0)/G)),c=Math.max(0,Math.floor((o.z-o.d-r-Z0)/G)),d=Math.min(H-1,Math.ceil((o.z+o.d+r-Z0)/G));for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const x=X0+i*G,z=Z0+j*G;if(hyp(x-clamp(x,o.x-o.w,o.x+o.w),z-clamp(z,o.z-o.d,o.z+o.d))<r)free[j*W+i]=0}}
        for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+i*G;if(x>545&&free[j*W+i]&&pathDistance(x,Z0+j*G)>8.74)free[j*W+i]=0}
        const at=(x,z)=>Math.round((z-Z0)/G)*W+Math.round((x-X0)/G),been=new Uint8Array(W*H),q=[at(-3,182)];been[q[0]]=1;
        while(q.length){const n=q.pop(),i=n%W;for(const m of [i?n-1:-1,i<W-1?n+1:-1,n-W,n+W])if(m>=0&&m<W*H&&free[m]&&!been[m]){been[m]=1;q.push(m)}}
        const near=(x,z)=>{let best=99;for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){const X=x+i*G,Z=z+j*G,d=hyp(i*G,j*G);if(d<best&&X>X0&&Z>Z0&&X<799&&been[at(X,Z)])best=d}return best},bad=[];
        cats.forEach((c,i)=>{if(near(...c)>2.2)bad.push('cat '+i)});jobs.forEach(j=>{if(near(j[1],j[2])>3)bad.push(j[0])});locations.forEach(o=>{if(near(o.x,o.z)>3||near(o.tx,o.tz)>.8)bad.push(o.name)});
        courses.forEach(c=>c.path().forEach((q,i)=>{if(near(...q)>.8)bad.push(c.name+' '+i)}));return {bad,cats:cats.length,places:locations.length}})()`);
      t.same(r.bad,[]);t.same([r.cats,r.places],[20,18]);
    });
    await t('the arrows: 306 ways from place to place, none broken, none a silly detour',async()=>{
      const r=await json(`(()=>{let bad=[],n=0;for(const a of locations)for(const b of locations){if(a===b)continue;n++;const r=findRoute(a.x,a.z,b.x,b.z),d=hyp(a.x-b.x,a.z-b.z);let len=0;for(let i=1;i<r.way.length;i++)len+=hyp(r.way[i][0]-r.way[i-1][0],r.way[i][1]-r.way[i-1][1]);if(!(r.length<1e6)||abs(len-r.length)>2||len<d-1||len>d*2.7+260)bad.push(a.name+' > '+b.name+' '+Math.round(len))}return {n,bad:bad.slice(0,5)}})()`);
      t.same(r,{n:306,bad:[]});
    });

    await t('races: every rival is faster than the one before',async()=>{
      const r=await json('[0,1,2].map(k=>[0,1,2].map(l=>bot.rival(k,l)))');for(const [k,[x,y,z]] of r.entries())t.ok(x>y+1&&y>z+1,'course '+k+': '+[x,y,z]);return r.map(x=>x.join(' > ')).join(' s, ')+' s';
    });
    await t('races: a careful driver beats every first rival with the first car',async()=>{
      await g('fresh();data.settings.damage=false;wet=0;data.plus.rain=0;1');const out=[];for(const k of [0,1,2]){const r=await json('bot.race('+k+',0,11)');t.ok(r.won,'course '+k+': '+JSON.stringify(r));out.push(r.time+' s')}return out.join(', ');
    });
    await t('races: the last rivals need a better car, and with racing parts a good driver beats them all',async()=>{
      const out=[];for(const k of [0,1,2]){const r=await json('bot.race('+k+',2,14)');t.ok(!r.won,'the first car won on course '+k+': '+JSON.stringify(r))}
      await g('bot.car(0,3);1');for(const k of [0,1,2]){const r=await json('bot.race('+k+',2,'+(k===2?20:16)+')');t.ok(r.won,'course '+k+' with racing parts: '+JSON.stringify(r));out.push(r.time+' s')}return out.join(', ');
    });
    await t('races: the prize comes once, later wins pay a part of it, and nobody skips a rival',async()=>{
      t.same(await json(`(()=>{fresh();const out=[];startRace(0,1);out.push(!!race);startRace(2,0);out.push(!!race);
        for(let i=0;i<2;i++){startRace(0,0);startIn=0;const money=data.money;race.time=20;endRace(true);out.push(data.money-money);closeAll()}
        startRace(0,1);out.push(race?.rival.name);leaveRace();const m=data.money;startRace(0,0);race.time=25;endRace(false);out.push(data.money-m,data.plus.won,data.plus.beat[0],data.plus.times[0]);return out})()`),[false,false,700,245,'Mika',150,2,1,2000]);
    });
    await t('events: the first car gets stars in every one of them',async()=>{
      await g('fresh();data.settings.damage=false;data.plus.rain=0;wet=0;luck(5);1');const out=[],bad=[];
      for(const i of [0,3,4,6,8,11,12,13,14]){let best=0;for(const s of ['{}','{swing:.5,flip:.95,room:3.4}','{swing:.72,flip:1.4,room:5}'])best=Math.max(best,await g('bot.slide('+i+','+s+')'));const [name,goal,stars]=await json('[locations['+i+'].name,locations['+i+'].goal,starsFor(locations['+i+'],'+best+')]');out.push(name+' '+(best/goal).toFixed(1));if(!stars)bad.push(name+' '+best+' of '+goal)}
      t.same(bad,[]);return 'share of the goal: '+out.join(', ');
    });
    await t('events: a star pays once, a better result pays only the new stars, giving up pays nothing',async()=>{
      t.same(await json(`(()=>{fresh();data.settings.damage=false;const o=locations[0],play=(n,quit)=>{startEvent(0);startIn=0;run.score=n;run.meters=300;const m=data.money;finish(quit);const s=summary;closeAll();return [s.stars,s.starPay,data.money-m===s.payment,s.payment>0]};
        return [play(o.goal*.5),play(o.goal*.5),play(o.goal*1.2),play(o.goal*9,true),data.plus.best[0],bestStars(0)]})()`),[[1,300,true,true],[1,0,true,true],[3,1600,true,true],[0,0,true,false],2100,3]);
    });

    await t('cats: each one pays once, the last one brings the big prize',async()=>{
      t.same(await json(`(()=>{fresh();data.xp=1e7;const m=data.money,r=data.rolls;for(let n=0;n<2;n++)for(const [x,z] of cats){v.x=x;v.z=z;stepCats()}return [data.money-m,data.rolls-r,data.plus.cats.length]})()`),[20*400+15000,3,20]);
    });
    await t('deliveries: in time pays 40% more, late pays the normal price',async()=>{
      t.same(await json(`(()=>{fresh();return [5,-1].map(left=>{startJob(0);const m=data.money;job.left=left;v.x=job.x;v.z=job.z;physics(.01);return [data.money-m,job]})})()`),[[1610,null],[1150,null]]);
      const times=await json('jobs.map((j,i)=>[j[0],expressTime(i),Math.round(findRoute(126.46,220,j[1],j[2]).length/expressTime(i)*3.6)])');for(const [name,,speed] of times)t.ok(speed>40&&speed<68,name+' needs '+speed+' km/h');return times.map(x=>x[1]+' s').join(', ');
    });
    await t('challenges: 500 days, always three different ones, the same for everybody on that day',async()=>{
      t.same(await json(`(()=>{fresh();const bad=[],used=new Set();for(let i=0;i<500;i++){const d=new Date(Date.UTC(2026,11,28+i)).toISOString().slice(0,10);setDay(d);const a=dayTasks(),b=dayTasks();if(a.length!==3||new Set(a.map(x=>x.id)).size!==3||JSON.stringify(a)!==JSON.stringify(b)||a.some(x=>/%n|undefined|NaN/.test(x.text)||!tasks[x.id][1].includes(x.n)))bad.push(d);a.forEach(x=>used.add(x.id))}setDay();return [bad,used.size===Object.keys(tasks).length]})()`),[[],true]);
    });
    await t('challenges: each pays once, all three bring a pack, and a new day starts at zero',async()=>{
      t.same(await json(`(()=>{fresh();data.xp=1e7;setDay('2026-12-30');listed=dayTasks();const m=data.money,r=data.rolls,sum=listed.reduce((n,x)=>n+x.pay,0);for(let k=0;k<3;k++)for(const x of listed)did(x.id,x.n,true);const one=[data.money-m-sum,data.rolls-r,data.plus.paid.length];setDay('2026-12-31');did('km',.1);const two=[data.plus.day,data.plus.paid.length,Object.keys(data.plus.did).length<2];setDay();return [one,two]})()`),[[0,1,3],['2026-12-31',0,true]]);
    });

    await t('saves: one from before version 2.0 comes in without a scratch',async()=>{
      t.same(await json(`(()=>{const old=initial();Object.assign(old,{money:98765,rolls:4,name:'Old Friend',xp:23000,runs:41,jobs:9,wins:3,distance:55000,passes:['ridge',4],claims:[0,1,2],codes:['EARLYBIRD']});old.owned[0]=2;old.parts[4][3]=1;old.slots[2]=[{name:'Mine',build:stock(2)}];old.settings.volume=71;delete old.settings.keys.radio;delete old.settings.keys.photo;old.settings.keys.camera='KeyN';
        const was=copy(old),now=withPlus(copy(old)),bad=[];for(const k of Object.keys(was))if(k!=='settings'&&JSON.stringify(was[k])!==JSON.stringify(now[k]))bad.push(k);for(const [k,x] of Object.entries(was.settings.keys))if(now.settings.keys[k]!==x)bad.push('key '+k);
        const keys=Object.values(now.settings.keys);return [bad,now.settings.volume,new Set(keys).size===keys.length,now.plus.coach,validBackup(now),validBackup(withPlus(copy(old)))]})()`),[[],71,true,9,true,true]);
    });
    await t('saves: nonsense in the new part is thrown out, the rest stays',async()=>{
      t.same(await json(`(()=>{const start=JSON.stringify(plusStart()),bad=[];for(const x of [null,1,'x',[],{time:9,rain:-1,radio:1.5,music:'loud',cats:[1,1,99,-1,'2'],best:{a:5,3:'x',4:-2},times:[],beat:null,day:'today',did:{km:1},paid:['km']}]){const y=tidyPlus(x);if(Array.isArray(x?.cats)){if(y.cats.join()!=='1')bad.push('cats '+y.cats);y.cats=[]}if(JSON.stringify(y)!==start)bad.push(JSON.stringify(y))}
        const good=Object.assign(plusStart(),{time:1,rain:0,radio:3,music:0,best:{0:1800},times:{1:8765},beat:{1:2},cats:[3,7],near:4,won:2,photos:1,coach:9,day:'2026-12-28',did:{km:3.5},paid:['km']});if(JSON.stringify(tidyPlus(good))!==JSON.stringify(good))bad.push('a good one changed');return bad})()`),[]);
    });
    await t('saves: damaged and made-up backups are refused',async()=>{
      t.same(await json(`(()=>{const say=change=>{const d=withPlus(initial());change(d);try{return validBackup(d)}catch{return 'crash'}};return [say(()=>{}),say(d=>d.money=NaN),say(d=>d.money=-5),say(d=>d.owned.pop()),say(d=>d.id=22),say(d=>d.builds[3].paint='red;x'),say(d=>d.builds[3].parts[2]=9),say(d=>d.history.push(['x',1,'<b>'])),say(d=>d.name='x'.repeat(40)),say(d=>d.settings.volume=900)]})()`),[true,...Array(9).fill(false)]);
    });

    await t('achievements: rivals and cats count, and numbers that contradict each other do not',async()=>{
      const KEY='portAzure.save.v3',of=async code=>({[KEY]:await g('(()=>{fresh();'+code+';save();return localStorage.getItem(key)})()')}),done=items=>Rules.progress('drift',items).filter(x=>x.done&&/rival|cats/.test(x.id)).map(x=>x.id);
      const one=await of('startRace(0,0);startIn=0;race.time=20;endRace(true);closeAll()'),all=await of('data.plus.beat={0:3,1:3,2:3};data.plus.won=11;data.plus.cats=cats.map((c,i)=>i)'),odd=await of('data.plus.beat={0:3,1:3,2:3};data.plus.won=2'),none=await of('');
      t.same([one,all,odd,none].map(done),[['drift-rival'],['drift-rival','drift-rivals','drift-cats'],[],[]]);t.same([one,all,odd,none].map(x=>Rules.doubts('drift',x).length),[0,0,1,0]);t.same([one,none].map(x=>Rules.hasProgress('drift',x)),[true,false]);
    });
    await t('a monkey presses 600 random things: no crash, no broken text, and the save stays valid',async()=>{
      await g("fresh();data.settings.sound=false;data.money=90000;data.rolls=12;data.passes=['ridge'];1");const all={};
      for(let i=0;i<4;i++){const r=await json('bot.monkey('+(2026+i)+',150)');t.same(r.bad,[]);for(const [k,n] of Object.entries(r.did))all[k]=(all[k]||0)+n}
      t.ok(Object.keys(all).length>25,'only '+Object.keys(all));return Object.keys(all).length+' kinds of actions';
    });

    await t('the radio: three songs, loud enough, never too loud, and the loop has no seam',async()=>{
      const out=[];for(let i=0;i<3;i++){const [name,secs,peak,db,seam]=JSON.parse(await g(`await (async()=>{const s=songs[${i}],b=await writeSong(s),l=b.getChannelData(0),r=b.getChannelData(1);let peak=0,sum=0;for(let i=0;i<l.length;i++){peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));sum+=l[i]*l[i]+r[i]*r[i]}return JSON.stringify([s.name,b.duration,peak,10*Math.log10(sum/l.length/2),Math.abs(l[0]-l[l.length-1])])})()`));
        t.ok(secs>40&&secs<70&&peak<.98&&db>-19&&db<-13&&seam<.06,name+': '+[secs,peak,db,seam].map(x=>x.toFixed(3)));out.push(name+' '+Math.round(secs)+' s '+db.toFixed(0)+' dB')}return out.join(', ');
    });
    await t('no errors',async()=>t.same(p.problems,[]));
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
