'use strict';
// pool24z: the thirty secrets. What counts as a skill shot, what does not, and what a find pays. No browser needed.
// How each secret is found by hand is tested in pool-hunt.cjs.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

// Real shots, found by trying thousands of them: balls [number, x, z], direction, power, spin
const SHOTS=[
  [19,'practice',[[0,.5446,-.0904],[3,.8199,.1849]],.7854,.483,-.115],[19,'normal',[[0,0,.5187],[3,0,-.0264]],-1.5708,.432,-.394],
  [20,'practice',[[0,-.544,-.091],[5,-.8639,.2289]],2.35619,.607,-.231],[20,'normal',[[0,.5927,-.0423],[5,.8573,.2223]],.7854,.543,-.259],
  [21,'practice',[[0,.386,.1678],[4,.3396,-.0603]],3.76845,.923,0],[21,'normal',[[0,.8558,.2562],[4,-.3159,-.3198]],.36772,.933,0],
  [22,'practice',[[0,-.45,0],[2,.27968,-.02863],[7,.27968,.02863],[4,1.22377,.58614]],.00275,.986,.017],[22,'practice',[[0,-.45,0],[2,.19327,-.02863],[7,.19327,.02863],[4,1.24147,.57865]],-.00165,.911,-.282],
  [23,'practice',[[0,.648,-.0134],[8,.9007,-.2658]],-.76392,.621,-.1],[23,'normal',[[0,.6488,.0003],[8,.8984,.2558]],.77676,.333,-.1],
  [24,'practice',[[0,-.2075,.0418],[8,.1144,-.0584]],-.34267,.559,0],[24,'practice',[[0,.0475,.0974],[8,-.5862,-.1691]],-2.78562,.829,0],[24,'practice',[[0,.2171,-.3026],[8,-.263,-.0285]],2.5379,.673,0],
  [25,'normal',[[0,-.45,0],[2,.35243,-.02863],[7,.35243,.02863]],.00007,.6,-.346],[25,'practice',[[0,-.45,0],[2,.25522,-.02863],[7,.25522,.02863]],.00004,.632,-.255],[25,'normal',[[0,-.45,0],[2,.24217,-.02863],[7,.24217,.02863]],-.00033,.841,-.349],
  [26,'crazy',[[0,-.66698,.09731],[5,-.80434,.27764]],3.28042,.77,0,['portal',12205]],[26,'crazy',[[0,-.84619,.13955],[5,-.81001,-.32705]],1.41315,.78,0,['portal',96247]],[26,'crazy',[[0,.41861,.38488],[5,.45836,-.37678]],4.03728,.976,0,['portal',682023]],[26,'crazy',[[0,-.60803,-.18703],[5,.57617,-.25761]],3.60313,.747,0,['portal',849461]],
  [27,'crazy',[[0,-.63818,-.16596],[5,-.00932,.01848]],3.9083,.205,0,['train',1]],[27,'crazy',[[0,-.55721,-.20604],[5,-.01061,.31206]],3.33914,.245,0,['train',1]],[27,'crazy',[[0,-.44899,-.19823],[5,.019,-.12115]],2.30774,.233,0,['train',1]],[27,'crazy',[[0,-.63295,.2713],[5,-.00785,.07713]],2.64348,.255,0,['train',1]]
];

(async()=>{
  const {SECRETS,GROUPS,skills}=await src('secrets.js'),{Sim,cueSpeed}=await src('physics.js'),{Film}=await src('replay.js'),{facts}=await src('rules.js'),{setTwist}=await src('twists.js'),{POCKETS,R,HX,HZ}=await src('table.js'),{Save,KEY}=await src('save.js'),{ITEMS}=await src('data.js');
  const T=suite('pool24z: the thirty secrets, what counts and what it pays');

  await T('thirty secrets in four groups, each with a name, two different hints, the exact way and what happens',()=>{
    T.same(SECRETS.map(s=>s.id),Array.from({length:30},(_,i)=>i+1));T.same(GROUPS.map(g=>[g[1],g[2]]),[[1,6],[7,18],[19,25],[26,30]]);const all=new Set();
    for(const s of SECRETS){for(const k of ['name','hint','clear','how','pay'])T.ok(typeof s[k]==='string'&&s[k].length>3,`${s.id}: no ${k}`);T.ok(new Set([s.hint,s.clear,s.how]).size===3,s.id+': the same text twice');T.ok(s.clear.length<=110&&s.hint.length<=80,s.id+': a hint is too long');all.add(s.name)}T.same(all.size,30,'a name twice')});

  // ── real shots ──
  const play=([,mode,balls,angle,power,up,fx])=>{const s=new Sim();for(const [i,x,z] of balls)s.put(i,x,z);if(fx)setTwist(s,...fx);const film=new Film(s,{angle,power,side:0,up});s.log.length=0;s.strike(angle,cueSpeed(power),0,up);s.run(30);film.log=s.log.slice();return {log:film.log,facts:facts(film.log),mode,film,sim:s}};
  const done=SHOTS.map(s=>[s,play(s)]);
  await T('real shots find the secrets 19 to 27, every time',()=>{for(const [s,o] of done)T.ok(skills(o).some(q=>q.id===s[0]),`${s[0]} was not found with ${JSON.stringify(s[2])}`);return done.length+' shots'});
  await T('no secret twice in one shot, and only what belongs to the mode',()=>{for(const [s,o] of done){for(const mode of ['practice','normal','crazy']){const l=skills({...o,mode}).map(q=>q.id);T.same(new Set(l).size,l.length,'twice');T.ok(l.every(i=>mode==='crazy'?i>=26&&i<=27:i>=19&&i<=25),`${mode} gave ${l}`);if(mode==='normal')T.ok(!l.includes(24),'24 outside of Practice')}T.ok(s[0]>25||!skills({...o,mode:'crazy'}).length)}});
  await T('the numbers on the cards are the real ones',()=>{
    for(const [s,o] of done)for(const q of skills(o)){if(q.id===25){const p=o.facts.pots;T.ok(q.dt>=0&&q.dt<=.15&&p.some(a=>a.t===q.t)&&q.a.pocket!==q.b.pocket&&Math.abs(q.b.t-q.a.t-q.dt)<1e-12)}if(q.id===23)T.same(q.pocket,o.facts.pots[o.facts.pots.length-1].pocket);if(q.id===22)T.same(new Set(q.balls).size,3);if(q.id===19||q.id===20)T.same([q.x,q.z],[o.sim.x[0],o.sim.z[0]]);if(q.id===26||q.id===27)T.ok(o.log.some(e=>e.a===q.ball&&e.type===(q.id===26?'portal':'pot')));if(q.id===21)T.ok(q.route.length>=6)}});

  // ── almost ──
  // Made-up shots: what the physics would have written down. balls: before; end: after
  const say=(balls,log,end,mode='practice')=>{const a=new Sim(),b=new Sim();for(const [i,x,z] of balls)a.put(i,x,z);for(const [i,x,z] of end)b.put(i,x,z);const l=[{type:'cue',t:0,a:0,b:-1},...log];return skills({log:l,facts:facts(l),mode,film:{start:a,cmd:{angle:0}},sim:b}).map(q=>q.id)};
  const hit=(t,b,x,z)=>({type:'hit',t,a:0,b,x,z}),rail=(t,a,b)=>({type:'rail',t,a,b,x:0,z:0}),pot=(t,a,b)=>({type:'pot',t,a,b}),jaw=(t,a,k,side)=>{const p=POCKETS[k];return {type:'jaw',t,a,b:k,x:p.x-p.ax*.05-p.az*side*.05,z:p.z-p.az*.05+p.ax*side*.05}};
  await T('19: a ball has to go down, and the cue ball has to stay within one ball radius',()=>{
    const go=(d,p=true)=>say([[0,-.5,0],[3,.3,0],[4,.9,.4]],[hit(.4,3,.24,0),...(p?[pot(1,3,2)]:[])],[[0,.24+d,0],[4,.9,.4]]);T.ok(go(0).includes(19));T.ok(go(R*.98).includes(19));T.ok(!go(R*1.05).includes(19),'too far');T.ok(!go(0,false).includes(19),'nothing went down');
    T.ok(!say([[0,-.5,0],[3,.3,0],[4,.9,.4]],[hit(.4,3,.24,0),pot(1,3,2),pot(1.2,0,1)],[[4,.9,.4]]).includes(19),'the cue ball fell in')});
  await T('20: back within one ball width, after touching a ball, without a cushion, and really away before',()=>{
    const go=(d,o={})=>say([[0,-.5,0],[3,.3,0]],[...(o.rail?[rail(.6,0,2)]:[]),...(o.miss?[]:[hit(.4,3,o.close?-.5+3.5*R:.24,0)])],[[0,-.5+d,0],[3,.6,0]]);T.ok(go(0).includes(20));T.ok(go(2*R*.98).includes(20));T.ok(!go(2*R*1.03).includes(20),'too far');T.ok(!go(0,{rail:true}).includes(20),'a cushion helped');T.ok(!go(0,{miss:true}).includes(20),'no ball was touched');T.ok(!go(0,{close:true}).includes(20),'it was never away')});
  await T('21: all four sides before the first ball. A fourth side afterwards is too late, the same side twice is one',()=>{
    const go=(l,late=[])=>say([[0,0,0],[3,.5,.3]],[...l.map((r,i)=>rail(.1+i*.2,0,r)),hit(2,3,.4,.3),...late.map((r,i)=>rail(2.2+i*.2,0,r))],[[0,.1,.1],[3,.6,.3]]);T.ok(go([0,2,3,5]).includes(21));T.ok(go([1,5,4,2]).includes(21));T.ok(!go([0,2,3]).includes(21));T.ok(!go([0,2,3],[5]).includes(21),'after the ball');T.ok(!go([0,1,2,3,4]).includes(21),'top twice, bottom twice, right: three sides');T.ok(!say([[0,0,0],[3,.5,.3]],[0,2,3,5].map((r,i)=>rail(.1+i*.2,0,r)),[[0,.1,.1],[3,.5,.3]]).includes(21),'no ball was hit')});
  await T('22: three different balls. Two are not enough, and the cue ball is none of them',()=>{
    const go=l=>say([[0,0,0],[1,.3,0],[2,.4,.1],[3,.5,.2],[4,-.6,-.3]],[hit(.2,1,.24,0),...l.map((b,i)=>pot(1+i*.4,b,i))],[[4,-.6,-.3]]);T.ok(go([1,2,3]).includes(22));T.ok(!go([1,2]).includes(22));T.ok(!go([1,2,0]).includes(22),'the cue ball is no deposit')});
  await T('23: the last ball, both jaws, one pocket',()=>{
    const go=(l,more=[])=>say([[0,0,0],[8,.6,-.3],...more],[hit(.2,8,.5,-.2),...l],[[0,.1,0],...more]);T.ok(go([jaw(1,8,2,1),jaw(1.1,8,2,-1),pot(1.3,8,2)]).includes(23));T.ok(go([jaw(1,8,2,-1),jaw(1.1,8,2,1),jaw(1.2,8,2,-1),pot(1.4,8,2)]).includes(23));T.ok(!go([jaw(1,8,2,1),jaw(1.1,8,2,1),pot(1.3,8,2)]).includes(23),'the same jaw twice');T.ok(!go([jaw(.8,8,1,1),jaw(1.1,8,2,-1),pot(1.3,8,2)]).includes(23),'two pockets');
    T.ok(!go([jaw(1,8,2,1),jaw(1.1,8,2,-1),pot(1.3,8,2)],[[5,-.4,.2]]).includes(23),'not the last ball');T.ok(!go([jaw(1,8,2,1),jaw(1.1,8,2,-1)]).includes(23),'it did not drop')});
  await T('24: only the 8 and the cue ball, two different cushions, a corner, in Practice',()=>{
    const go=(rails,k,o={})=>say([[0,-.3,0],[8,.1,0],...(o.more||[])],[hit(.2,8,.04,0),...rails.map((r,i)=>rail(.4+i*.3,8,r)),pot(2,8,k)],[[0,.1,.2],...(o.more||[])],o.mode);T.ok(go([0,2],5).includes(24));T.ok(!go([0],3).includes(24),'one cushion');T.ok(!go([0,1],3).includes(24),'the same side twice');T.ok(!go([0,3],1).includes(24),'a side pocket');T.ok(!go([0,2],5,{more:[[5,.8,.4]]}).includes(24),'another ball on the table');T.ok(!go([0,2],5,{mode:'normal'}).includes(24),'not in Practice')});
  await T('25: two pockets, at most 0.15 seconds apart. The closest pair is on the photo',()=>{
    const go=l=>say([[0,0,0],[1,.3,0],[2,.4,.1],[3,.5,.2],[4,-.6,-.3]],[hit(.2,1,.24,0),...l],[[0,.1,0],[4,-.6,-.3]]);T.ok(go([pot(1,1,2),pot(1.14,2,3)]).includes(25));T.ok(go([pot(1,1,2),pot(1,2,3)]).includes(25),'at the same moment');T.ok(!go([pot(1,1,2),pot(1.16,2,3)]).includes(25),'too late');T.ok(!go([pot(1,1,2),pot(1.05,2,2)]).includes(25),'the same pocket');T.ok(!go([pot(1,1,2),pot(1.05,0,3)]).includes(25),'the cue ball does not count');
    const l=[{type:'cue',t:0,a:0,b:-1},hit(.2,1,.24,0),pot(1,1,2),pot(1.12,2,3),pot(1.15,3,4)],a=new Sim();a.put(0,0,0);T.same(+skills({log:l,facts:facts(l),mode:'normal',film:{start:a,cmd:{angle:0}},sim:a}).find(q=>q.id===25).dt.toFixed(3),.03)});
  await T('26: the same ball twice. 27: the train has to push a ball that then drops, not the cue ball',()=>{
    const go=l=>say([[0,0,0],[1,.3,0],[2,.4,.1]],[hit(.2,1,.24,0),...l],[[0,.1,0]],'crazy'),ring=(t,a)=>({type:'portal',t,a,b:0}),train=(t,a)=>({type:'train',t,a});T.same(go([ring(1,1),ring(2,1),ring(3,1)]),[26]);T.same(go([ring(1,1),ring(2,2)]),[],'two balls, once each');T.same(go([ring(1,0),ring(2,0)]),[26],'the cue ball may travel');
    T.same(go([train(1,1),pot(2,1,4)]),[27]);T.same(go([train(1,0),pot(2,1,4)]),[],'the train pushed the cue ball');T.same(go([pot(.5,1,4),train(1,2)]),[],'it dropped before, or not at all');T.same(go([train(1,1),pot(2,2,4)]),[],'another ball dropped')});

  // ── coins, badge, cue ──
  const box=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}},fresh=(store=box())=>new Save(store,{now:()=>1.8e12,day:()=>'2027-01-15'});
  await T('25 coins for each, once; marks at 10, 20 and 30; the cue After Hours with the last one',()=>{
    const s=fresh(),c0=s.data.coins,marks=[];T.ok(ITEMS.cues.find(c=>c.id==='afterhours'&&c.price===undefined));for(let i=1;i<=30;i++){T.ok(!s.owns('cues','afterhours'),'the cue came too early');const r=s.secret(i);T.same([r.n,r.coins],[i,25]);if(r.mark)marks.push(r.mark);T.same(s.secret(i),null,'paid twice')}
    T.same(marks,[10,20,30]);T.same(s.data.coins-c0,750);T.ok(s.owns('cues','afterhours'));T.same(s.buy('cues','afterhours'),'owned');T.same(fresh().buy('cues','afterhours'),'earned','for sale');return '750 coins'});
  await T('found secrets, hints and the count stay after closing the page, and move with a copied save',()=>{
    const store=box(),a=fresh(store);for(const i of [3,17,29])a.secret(i);a.data.hints[5]=2;a.data.hints[6]=1;a.write();const b=fresh(store);T.same([b.found,b.data.secrets,b.data.hints,b.data.coins],[3,a.data.secrets,{5:2,6:1},a.data.coins]);T.same(b.secret(17),null,'paid again after closing the page');
    const c=fresh();T.ok(c.import(b.export()));T.same([c.found,Object.keys(c.data.secrets)],[3,['3','17','29']]);T.same(c.secret(3),null,'paid again on another computer')});
  await T('strange numbers in a save are no secrets',()=>{const store=box();store.setItem(KEY,JSON.stringify({v:1,secrets:{0:5,31:5,abc:5,7:'yes',8:-3,9:1e99,10:1.7e12},hints:{2:9,40:1}}));const s=fresh(store);T.same(Object.keys(s.data.secrets),['7','8','9','10']);T.ok(Object.values(s.data.secrets).every(v=>Number.isFinite(v)&&v>=1));T.same(s.data.hints,{2:2})});

  // ── the guests of China Mode ──
  await T('tiger, skeleton and shoe have no holes, at all three qualities',async()=>{
    const {Clay}=await src('show/clay.js'),S=await src('show/skeleton.js'),{shape}=await src('show/tiger.js'),old=Clay.prototype.skin;let n=0,bad=[];
    Clay.prototype.skin=function*(area,cell,...more){const r=yield* old.call(this,area,cell,...more),e=new Map(),{tri}=r;n++;for(let i=0;i<tri.length;i+=3)for(let k=0;k<3;k++){const a=tri[i+k],b=tri[i+(k+1)%3],key=a<b?a+'_'+b:b+'_'+a;e.set(key,(e.get(key)||0)+1)}const open=[...e.values()].filter(v=>v===1).length;if(open)bad.push(open+' open edges at '+cell);return r};
    try{for(const q of [0,1,2])S.shape(q);for(const q of [.03,.022,.017]){const g=shape(q);let r=g.next();while(!r.done)r=g.next()}}finally{Clay.prototype.skin=old}T.same(bad,[]);T.ok(n>=6);return n+' shapes'});
  T.ok(HX>HZ);process.exitCode=T.done()?1:0;
})();
