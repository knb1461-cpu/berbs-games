'use strict';
// Roll a Username: the odds, the luck and the words, rolled very many times. No browser needed.
const {suite}=require('../driver.cjs'),{source}=require('../server.cjs');
const Names=new Function(source('games/username/names.js')+'\nreturn Names')();
// Always the same dice, so a test that passes today passes tomorrow.
const dice=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const near=(got,want,part)=>Math.abs(got-want)<=want*part;

(async()=>{const t=suite('Roll a Username: the odds and the luck');
  await t('the odds add up to one, with any luck',async()=>{
    for(const luck of [1,1.1,1.5,2.1,4,10,25])for(const l of [Names.odds(luck),Names.finishOdds(luck)]){t.ok(Math.abs(l.reduce((a,b)=>a+b,0)-1)<1e-9,'luck '+luck);t.ok(l.every(p=>p>=0&&p<=1))}
    t.same(Names.odds(1).map(p=>Math.round(p*1000)),[435,285,166,82,27,5]);
  });

  await t('400,000 rolls come out the way the odds say',async()=>{
    const random=dice(7),N=400000,tiers=Array(6).fill(0),fx=Array(5).fill(0);
    for(let i=0;i<N;i++){const v=Names.roll({random});tiers[v.tier]++;fx[v.fx]++}
    Names.odds(1).forEach((p,i)=>t.ok(near(tiers[i]/N,p,.05),Names.TIERS[i].name+' '+tiers[i]/N+' instead of '+p));
    Names.finishOdds(1).slice(1,4).forEach((p,i)=>t.ok(near(fx[i+1]/N,p,.12),Names.FINISHES[i+1].name+' '+fx[i+1]/N+' instead of '+p));t.ok(fx[4]>280&&fx[4]<520,'Glitch '+fx[4]);
  });

  await t('more luck means more rare names, never fewer',async()=>{
    let last=Names.odds(1);for(const luck of [1.1,1.3,1.8,2]){const now=Names.odds(luck);for(const i of [3,4,5])t.ok(now[i]>last[i],'tier '+i+' at luck '+luck);t.ok(now[0]<last[0]||now[0]===0);last=now}
    t.ok(near(Names.odds(2)[5],.01,.001)&&near(Names.odds(10)[5],.05,.001),'ten times the luck, ten times the Mythics');
  });

  await t('nobody waits longer than promised',async()=>{
    const worst=()=>.999999;   // dice that never roll anything rare
    let dry=[0,0],gap4=0,gap5=0;
    for(let i=1;i<=1300;i++){
      const v=Names.roll({dry,random:worst});gap4++;gap5++;
      if(v.tier>=4){t.ok(v.helped);t.same(v.tier===5?gap5:gap4,Names.SURE[v.tier],'roll '+i);gap4=0;if(v.tier===5)gap5=0}
      dry=[v.tier>=4?0:dry[0]+1,v.tier===5?0:dry[1]+1];
    }
    t.ok(gap4<Names.SURE[4]&&gap5<Names.SURE[5]);t.same([4,5].map(n=>Names.roll({dry:n===4?[Names.SURE[4]-1,0]:[0,Names.SURE[5]-1],random:worst}).tier),[4,5]);
  });

  await t('every name can be saved, and every word it is made of is in the album',async()=>{
    const random=dice(11),all=new Set(Names.PAGES.flatMap(p=>p.list.map(w=>p.id+'-'+w.toLowerCase()))),seen=new Set();
    t.same(all.size,Names.WORDS);t.same(Names.WORDS,140);
    for(let i=0;i<60000;i++){
      const v=Names.roll({random,luck:i%4+1});t.ok(/^[A-Za-z0-9_]{1,32}$/.test(v.name),v.name);t.ok(v.words.length>0&&v.words.every(w=>all.has(w)&&/^[a-z0-9][a-z0-9-]{0,29}$/.test(w)),v.name+' '+v.words);v.words.forEach(w=>seen.add(w));
      if(v.tier<4)t.ok(v.words.length===2||v.name.startsWith('Captain')||v.name.startsWith('Doctor')||v.name.startsWith('Agent'),v.name);
    }
    t.same([...all].filter(w=>!seen.has(w)),[],'words that never come');
  });

  await t('words of names from the first beta are found again',async()=>{
    t.same([...Names.wordsIn('TurboDuck482')].sort(),['a-turbo','b-duck']);t.same([...Names.wordsIn('Sleepy_Potato7')].sort(),['a-sleepy','b-potato']);t.same([...Names.wordsIn('OGGecko')],['b-gecko']);
    t.same([...Names.wordsIn('Quack')],['c-quack']);t.ok(Names.wordsIn('Berb').includes('c-berb'));t.same([...Names.wordsIn('Zed_9')],[]);
  });

  await t('luck: words, full pages and the beta count, lucky rolls come when they should',async()=>{
    t.same(Names.steady(()=>false),{words:0,full:0,luck:1});t.ok(near(Names.steady(()=>true).luck,1+140*.005+.3+.1,.0001));t.ok(near(Names.steady(w=>w==='beta').luck,1.1,.0001));
    const page=Names.steady(w=>w.startsWith('c-'));t.same([page.words,page.full],[20,1]);
    t.same([1,9,10,11,20,99,100,101,110,200].map(Names.turbo),[1,1,2,1,2,1,10,1,2,10]);
  });

  await t('a duel: the rarer name wins, then the shorter one',async()=>{
    const v=(name,tier,fx=0)=>({name,tier,fx});
    t.same(Names.versus(v('Aa',3),v('B',2)),1);t.same(Names.versus(v('Aa',0),v('B',2)),-1);t.same(Names.versus(v('Aaa',1),v('Bb',1)),-1);t.same(Names.versus(v('Aaa',1),v('Bbb',1)),0);t.same(Names.versus(v('Shiny',0,1),v('Plain',1)),1,'a finish counts');
    t.ok(Names.oneIn(v('X',5,4))>Names.oneIn(v('X',5))&&Names.oneIn(v('X',5))===200);
  });

  await t('a full collection gives up its most common, oldest name, never the one you wear',async()=>{
    const names=[{name:'New',tier:0},{name:'Rare1',tier:2},{name:'Shiny1',tier:0,fx:1},{name:'Mine',tier:0},{name:'Old',tier:0},{name:'Worn',tier:0}];
    t.same(names[Names.spare(names,'Worn')].name,'Old');t.same(names[Names.spare(names,'')].name,'Worn');
  });
  process.exitCode=t.done()?1:0;
})();
