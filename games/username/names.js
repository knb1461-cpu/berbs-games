// Roll a Username: the words, the odds and the luck. No page in here, so the tests can roll a million names.
const Names=(()=>{
  // The first 40 words of both lists and the first 10 short names are from the first beta. Old saved names use them.
  const BEGIN=['Frost','Ghost','Pixel','Turbo','Sleepy','Orbit','Neon','Mango','Goose','Night','Static','Tiny','Grape','Sky','Blitz','Velvet','Wild','Dusty','Sunny','Lunar','Rocket','Cyber','Jelly','Cloud','Sonic','Zero','Lowkey','Spicy','Secret','Silly','Quick','Glitch','Plasma','Storm','Nova','Silent','Lucky','Crazy','Purple','Flying',
    'Mighty','Fuzzy','Golden','Midnight','Cosmic','Electric','Bubble','Thunder','Shadow','Solar','Crispy','Dizzy','Royal','Hyper','Rainbow','Frozen','Magic','Mystic','Atomic','Retro'];
  const END=['Pilot','Kiwi','Duck','Toast','Berb','Rider','Panda','Spark','Bee','Cat','Drive','Drift','Waffle','Vortex','Star','Axle','Echo','Wheel','Orbit','Shift','Ninja','Wolf','Bird','Chick','Cobra','Dash','Rocket','Peach','Banana','Potato','Skater','Tide','Whale','Ace','Runner','Fox','Bean','Pebble','Shark','Gecko',
    'Dragon','Penguin','Taco','Noodle','Wizard','Pancake','Falcon','Otter','Pickle','Cookie','Raccoon','Comet','Muffin','Turtle','Yeti','Koala','Samurai','Pirate','Robot','Mantis'];
  const ONE=['Berb','Quack','Nova','Rift','Halo','Vex','Zap','Zen','Echo','Jet','Onyx','Flux','Lux','Orb','Volt','Fizz','Moss','Rune','Zest','Pixl'];
  const OG=['OG','Ultra','Prime','Mega','Omega','Supreme'];

  // chance: how often a tier comes up with normal luck. The same odds as in the first beta.
  const TIERS=[
    {name:'Common',color:'#e4d6ff',chance:.435,like:'TurboDuck482'},{name:'Uncommon',color:'#aafa73',chance:.285,like:'Turbo_Duck7'},{name:'Rare',color:'#55e7fa',chance:.166,like:'TurboDuck'},
    {name:'Epic',color:'#db96ff',chance:.082,like:'xTurboDuckx'},{name:'Legendary',color:'#ffe052',chance:.027,like:'OGDuck'},{name:'Mythic',color:'#ff79a7',chance:.005,like:'Quack'}
  ];
  // Any name can also come with a finish. That is separate luck: a Common name can be a Glitch.
  const FINISHES=[{id:'',name:'',chance:1},{id:'shiny',name:'Shiny',chance:1/16},{id:'neon',name:'Neon',chance:1/60},{id:'holo',name:'Holo',chance:1/250},{id:'glitch',name:'Glitch',chance:1/1000}];
  // Nobody waits forever: after this many rolls without one, the next roll is at least that good.
  const SURE={4:90,5:600};
  const LIMIT=200,WORDS=BEGIN.length+END.length+ONE.length;

  // With luck, everything above Common comes that many times as often. Checked from the rarest down, like the dice below.
  function odds(luck=1){
    const out=Array(6).fill(0);let left=1;
    for(let t=5;t>0;t--){out[t]=Math.min(left,TIERS[t].chance*luck);left-=out[t]}
    out[0]=left;return out;
  }
  function finishOdds(luck=1){
    const out=Array(5).fill(0),k=Math.sqrt(luck);let left=1;
    for(let f=4;f>0;f--){out[f]=Math.min(left,FINISHES[f].chance*k);left-=out[f]}
    out[0]=left;return out;
  }
  function draw(list,x){for(let i=list.length-1;i>0;i--){if(x<list[i])return i;x-=list[i]}return 0}
  // How rare a name is with normal luck: "1 in this many".
  const oneIn=v=>Math.round(1/(TIERS[v.tier].chance*FINISHES[v.fx||0].chance));

  function build(tier,rnd){
    const any=l=>l[Math.floor(rnd()*l.length)],digit=(from,n)=>from+Math.floor(rnd()*n);
    if(tier===5){const w=any(ONE);return {name:w,words:['c-'+w.toLowerCase()]}}
    const a=any(BEGIN);let b=any(END);while(b===a)b=any(END);
    const A='a-'+a.toLowerCase(),B='b-'+b.toLowerCase();
    if(tier===4)return {name:any(OG)+b,words:[B]};
    if(tier===3){
      const k=Math.floor(rnd()*7);if(k>3)return {name:['Captain','Doctor','Agent'][k-4]+b,words:[B]};
      return {name:['x'+a+b+'x','The'+a+b,'Real'+a+b,'Not'+a+b][k],words:[A,B]};
    }
    return {name:tier===2?a+b:tier===1?a+'_'+b+digit(1,9):a+b+digit(100,900),words:[A,B]};
  }
  // One roll. dry: how many rolls it has been since the last Legendary (or better) and since the last Mythic.
  function roll({luck=1,dry=[0,0],random=Math.random}={}){
    let tier=draw(odds(luck),random());const sure=dry[1]+1>=SURE[5]?5:dry[0]+1>=SURE[4]?4:0,helped=sure>tier;if(helped)tier=sure;
    const fx=draw(finishOdds(luck),random());
    return {...build(tier,random),tier,fx,helped};
  }

  // ---- luck. Every word in the album helps a little, a full page helps more. Every 10th roll counts double, every 100th ten times.
  const PAGES=[{id:'a',name:'First words',list:BEGIN},{id:'b',name:'Second words',list:END},{id:'c',name:'Short names',list:ONE}];
  const foundOn=(page,has)=>page.list.filter(w=>has(page.id+'-'+w.toLowerCase())).length;
  function steady(has){
    const words=PAGES.reduce((n,p)=>n+foundOn(p,has),0),full=PAGES.filter(p=>foundOn(p,has)===p.list.length).length;
    return {words,full,luck:1+words*.005+full*.1+(has('beta')?.1:0)};
  }
  const turbo=n=>n%100===0?10:n%10===0?2:1;   // n: the number of the roll, starting at 1

  // Which words are in a name from an older save? They go into the album too.
  const wordsIn=name=>[...BEGIN.filter(w=>name.includes(w)).map(w=>'a-'+w.toLowerCase()),...END.filter(w=>name.includes(w)).map(w=>'b-'+w.toLowerCase()),...ONE.filter(w=>name===w).map(w=>'c-'+w.toLowerCase())];
  // A duel: the rarer name wins, then the shorter one. 0: nobody.
  const versus=(p,q)=>Math.sign(oneIn(p)-oneIn(q)||q.name.length-p.name.length);

  // Room for one more in a full collection: the most common name goes, the oldest first, never the one being worn.
  function spare(names,worn){let at=-1;names.forEach((v,i)=>{if(v.name!==worn&&(at<0||oneIn(v)<=oneIn(names[at])))at=i});return at}
  return {BEGIN,END,ONE,TIERS,FINISHES,SURE,LIMIT,WORDS,PAGES,odds,finishOdds,oneIn,roll,steady,foundOn,turbo,wordsIn,versus,spare};
})();
