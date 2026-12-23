'use strict'
// Run with node sf-wheelie/check.cjs from this checkout. Pure game logic,
// stubbed WebGL and DOM. No real network, inputs, accounts or storage.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {makeLobby}=require('./crew-server.cjs')
const shell=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')
const data=shell.match(/id="wheelieData"[^>]*>([^<]+)<\/script>/)[1]
const game=Buffer.from(data,'base64').toString('utf8')
const script=game.split('<script>')[1].split('</script>')[0]
new Function(script)
const body=script.slice(script.indexOf('(()=>{')+6,script.indexOf('loadGame().catch'))
const setup="const nop=()=>{},performance={now:()=>1000},requestAnimationFrame=nop,cancelAnimationFrame=nop,setTimeout=nop,setInterval=nop,clearInterval=nop,clearTimeout=nop,location={protocol:'https:',hostname:'example.test',href:'https://example.test/',search:'',hash:''},navigator={userAgent:'',hardwareConcurrency:8},localStorage={getItem:()=>null,setItem:nop},sessionStorage=localStorage,innerWidth=1280,innerHeight=720,devicePixelRatio=1,matchMedia=()=>({matches:false}),window={addEventListener:nop,removeEventListener:nop,innerWidth,innerHeight,location,devicePixelRatio,matchMedia,top:null},fake=new Proxy({getImageData:()=>({data:new Uint8Array(200000)}),measureText:s=>({width:String(s).length*12}),getExtension:()=>null,getParameter:()=>2048,createLinearGradient:()=>fake,createRadialGradient:()=>fake},{get(t,k){if(k in t)return t[k];return /^[A-Z_0-9]+$/.test(k)?1:()=>true}}),el=()=>new Proxy({width:1280,height:720,innerHTML:'',textContent:'',style:{setProperty:nop,removeProperty:nop},dataset:{},classList:{add:nop,remove:nop,toggle:nop,contains:()=>false},getContext:()=>fake,getBoundingClientRect:()=>({x:0,y:0,top:0,left:0,width:1280,height:720}),querySelector:()=>null,querySelectorAll:()=>[],children:[]},{get:(t,k)=>k in t?t[k]:nop}),els={},document={createElement:el,body:el(),documentElement:el(),getElementById:id=>id===\"goalBar\"?null:els[id]??=el(),addEventListener:nop,querySelector:()=>null,querySelectorAll:()=>[]},confirm=()=>true,alert=nop,console={log:nop,warn:nop,error:nop},Image=el,fetch=()=>{throw Error('network disabled in test')};const TextEncoder=class{encode(s){return Uint8Array.from(unescape(encodeURIComponent(s)),c=>c.charCodeAt(0))}},TextDecoder=class{},URLSearchParams=class{get(){return null}has(){return false}},btoa=s=>(t=>{let b=unescape(encodeURIComponent(t)),abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',s='',n=0,z=0;for(let i=0;i<b.length;i++){n=(n<<8)+b.charCodeAt(i);z+=8;while(z>=6){z-=6;s+=abc[n>>z&63]}}if(z)s+=abc[(n<<(6-z))&63];while(s.length%4)s+='=';return s})(decodeURIComponent(escape(s))),atob=s=>unescape(encodeURIComponent((b=>{let s='',alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',n=0,z=0;for(let c of b){let i=alphabet.indexOf(c);if(i<0)continue;n=(n<<6)+i;z+=6;if(z>=8){z-=8;s+=String.fromCharCode(n>>z&255)}}return decodeURIComponent(escape(s))})(s)));"
function run(label,tail){
 const value=new Function(setup+'\nreturn (function(){\n'+body+'\n'+tail+'\n})();')()
 assert.equal(value,true,label)
 console.log('PASS',label)
}

run("persistent jobs","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Roam');for(let j=0;j<jobData.length;j++){\n"+
" const s=offerFor(j);profile.career.shift=s;let a=jobPoint(s);g.x=a[1];g.z=a[2];workStop(s);let b=jobPoint(s);g.x=b[1];g.z=b[2];s.traveled=s.distance+1;renderFrame();if(j===12)photo39(g);\n"+
" for(let i=0;i<4&&atWork();i++)workStop(s);if(atWork())throw Error('Job '+j)\n"+
"}\n"+
"let v=read37(pack37()).profile;return v.career.total===15&&v.career.runs.every(n=>n===1)")

run("modes and recovery","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Practice');for(let i=0;i<10;i++){cfg.rag39=i;retry();g.v=12;crash('Road');for(let j=0;j<220;j++)tick37(1/120);renderFrame();if(!g.rag?.bodies.every(b=>b.q.every(Number.isFinite)))throw Error(crashModes39[i])}\n"+
"retry();cfg.rag39=0;inputs.set(1,'gas');for(let i=0;i<200;i++)tick37(1/60);crash('Manual bail');for(let i=0;i<120;i++)tick37(1/60);\n"+
"if(!startReplay37(g))throw Error('Replay not available');\n"+
"for(let n of ['Space','KeyV','KeyV','KeyV','ArrowRight','KeyW','KeyH','KeyE','Escape']){replayKey39(g,n);renderFrame()}rise39(g);for(let j=0;j<60;j++)tick37(1/60);if(!g.walk)throw Error('Failed to stand');g.x=g.park37[0];g.z=g.park37[2];toggleWalk37(g);return !g.walk&&!g.crash")

run("new career and transfer","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Roam');\n"+
"for(let k of ['Missions','Secrets','Crew','Jobs','Garage','Saves']){openApp(k);appUI()}\n"+
"for(let i=1;i<=50;i++){tab39=i>=31?3:0;detail39=i;if(!missionPage39().includes('Accept mission'))throw Error('Details missing '+i)}\n"+
"openApp('Missions');action('inspect39:3');action('start39:3');let p=trip39();let one=paths39[3][0];Object.assign(g,{x:one[0],z:one[1],v:3});missionStep39(g,.01);if(read37(pack37()).profile.trip39.n!==1)throw Error('Checkpoint not saved');\n"+
"for(let [x,z] of paths39[3].slice(1)){g.x=x;g.z=z;missionStep39(g,.01)}\n"+
"let cash=profile.cash;progress39(3,500);if(cash!==profile.cash||p.done[3]!==1)throw Error('Duplicate payout');\n"+
"for(let k of Object.keys(p.daily))tally39(k,1e4);\n"+
"cash=profile.cash;for(let k of Object.keys(p.daily))tally39(k,1e4);\n"+
"if(cash!==profile.cash||!p.dPaid)throw Error('Daily reward');\n"+
"p.active=2;p.diff=cfg.diff;for(let secs of [2,5]){Object.assign(g,{front:1,elapsed:secs,live39:true,meters:17,landTier37:null});land();if(secs<5&&p.done[2])throw Error('Too early')}\n"+
"return p.done[2]===1&&read37(pack37()).profile.trip39.done[3]===1")

run("garage both quality levels","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;openAll37();workshopPage('garage');for(let pc of ['School','Big']){\n"+
" cfg.pc=pc;cfg.gfx=pc==='Big'?2:0;applyCity();\n"+
" for(let d of defs){loadRig(d.id);action('spread39');action('glow39');renderFrame();action('compare39');renderFrame();\n"+
" if(!rig.parts.every(p=>p.center.every(Number.isFinite)))throw Error(d.name)}\n"+
"}\n"+
"return read37(pack37()).profile.owned.length===36&&notes.length===36")

run("discovery and reward","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Roam');cfg.empty=false;renderFrame();let p=trip39();for(let i=1;i<=50;i++){let [x,z]=spots39[i];g.x=x;g.z=z;g.y=terrainAt(x,z);stream(x,z);g.clock=i===31?117:i===32||i===36?90:i===10?19:24;g.goldUntil39=99;let found=activeSpot39(i,g);if(i===33)g.x+=15;missionStep39(g,.01);drawWorld39(g);if(!visible39(i)&&i!==46&&i!==35){useSecret39(g,i);if(i===19){g.clock=g.arcade39+.211;useSecret39(g,i)}}else if(i===46||i===35)unlock39(i)}\n"+
"const cash=profile.cash;for(let i=1;i<=50;i++)unlock39(i);\n"+
"if(cash!==profile.cash||cash!==29000||!owned(34)||!owned(35))throw Error('Rewards');\n"+
"for(let k of Object.keys(p.unlock))if(!['d5','d20','d40','d50'].includes(k))reward39(k);\n"+
"return Object.keys(read37(pack37()).profile.trip39.found).length===50")

run("course collision","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;for(let pt of [...spots39.slice(1),...birdStops39,...Object.values(paths39).flat(),...cones39]){\n"+
" let [x,z]=pt;stream(x,z);if(blocked(x,z,.52)||!Number.isFinite(terrainAt(x,z)))throw Error('Blocked '+x+' '+z)\n"+
"}return true")

run("crew snapshots","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Roam');let p=lobby39('Direct host',44222);g.v=3;let s=state39(g,p);if(!validPose39(s))throw Error('invalid state');receive39(p,{...s,n:23456,y:1e9});if(p.peers.size)throw Error('Invalid accepted');receive39(p,{...s,n:23456,x:2});renderFrame();openApp('Crew');let raw=appUI();trip39().active=33;trip39().diff=0;g.front=1;g.elapsed=3;for(let i=0;i<42;i++){receive39(p,{...s,n:23456,x:2,seconds:i/10});sync39(g,.1)}leave39();return trip39().done[33]===1&&raw.includes('23456')")

run("steering invariant","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;\n"+
"startRide('Practice');const bad=[],steps=[];let count=0;\n"+
"for(let d of defs)for(let h=0;h<5;h++)for(let hz of [90,120]){\n"+
" let ref;for(const [fps,steer] of [[30,'left'],[60,'right'],[144,'']]){\n"+
"  Object.assign(g,{d,id:d.id,m:mods(d.id),stat:stats(d,mods(d.id)),v:0,wear:0,charge:100,angle:0,angular:0,rear:0,clock:0,crash:0,crank:0,bob:0,bounce:0,travel:0,shock:0,heading:0,front:0,tilt:0,height:0,mileage:0,camYaw:0,steer:0});initMotion(g);cfg.diff=h;\n"+
"  inputs.clear();inputs.set(0,'gas');inputs.set(1,'lift');inputs.set(2,steer);\n"+
"  let acc=0,i=0;while(i<6*hz&&!g.crash){acc+=1/fps;while(acc+1e-9>=1/hz&&!g.crash){g.x=g.z=g.y=g.tilt=0;g.clock+=1/hz;cycleControl(1/hz);acc-=1/hz;i++}}\n"+
"  count++;if(!g.crash||ref&&ref!==i||g.cause!=='Tipped back')bad.push([d.id,h,hz,i,g.angle]);ref=i;steps.push(i/hz)\n"+
" }\n"+
"}\n"+
"if(bad.length)throw Error(JSON.stringify(bad.slice(0,4)));return count===1080")

run("manual wheelie","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Practice');let r=g,trace=[],maxLift=0,hit=0;inputs.set(1,'lift');\n"+
"for(let j=0;j<65*90;j++){\n"+
"  if(j%6===0){\n"+
"   let miss=r.balance37-4-r.angle-.24*r.angular;\n"+
"   if(miss>0)inputs.set(2,'gas');else inputs.delete(2);\n"+
"   if(miss< -3)inputs.set(3,'brake');else inputs.delete(3)\n"+
"  }\n"+
"  r.x=r.z=r.tilt=r.y=0;r.clock+=1/90;cycleControl(1/90);maxLift=max(maxLift,r.elapsed);if(j%45===0&&trace.length<10)trace.push([j,round(r.angle),round(r.angular),round(r.balance37),round(r.v*10)]);if(r.crash){hit=j;break}\n"+
"}\n"+
"return maxLift>=60&&!hit")

run("nearby rider and spawn separation","cfg.pc='School';cfg.gfx=0;cfg.empty=true;expand();applyCity();sizeScreen();buildBike(0);buildStage();buildRider();buildCity();stream(0,0);ready=true;startRide('Roam');let p=lobby39('Direct host',11111),self=g,model39=rig,look39=M;let s=state39(g,p);receive39(p,{...s,n:12345});renderFrame();\n"+
"if(nearby39.size)throw Error('unseparated spawn');\n"+
"for(let d of defs){\n"+
" let o=state39({...g,d,id:d.id,m:mods(d.id)},p);o.n=12345;o.x=4;o.a=21;o.seconds=3;\n"+
" p.peers.clear();discard39(o.n);receive39(p,o);renderFrame();\n"+
" if(!nearby39.has(o.n)||nearby39.get(o.n).bike.d.id!==d.id||rig!==model39||M!==look39||g!==self)throw Error('Kit '+d.name);\n"+
" let snap={...o,stop:1,park:[4,0,1,0]};receive39(p,snap);renderFrame();\n"+
"}\n"+
"crash('Bail');const q=state39(g,p);q.x=4;q.n=12345;\n"+
"if(!validPose39(q))throw Error('Ragdoll snapshot');receive39(p,q);renderFrame();leave39();return !nearby39.size")

// Room validation is tested separately from the rendering client.
const {dispatch,expire}=makeLobby();
const a=dispatch({op:'create',name:'Bay',diff:1,ranked:true,pass:'123'},0);
const b=dispatch({op:'join',name:'Bay',diff:1,pass:'123'},0);
const invalid=[{op:'join',name:'Bay',diff:2,pass:'123'},{op:'join',name:'Bay',diff:1,pass:'456'}];
const snap=(u,x,a,seconds)=>({n:u.n,id:0,x,y:0,z:0,h:0,v:20,a,lean:0,spin:0,air:0,sag:0,bar:0,gas:1,brake:0,diff:1,seconds,best:5e3,score:0,trick:0,paint:0,rim:0,shirt:0,helmet:0,stop:0,rag:null,job:0,vote:0,say:0,tag:0});
let bad=0;for(const data of invalid){try{dispatch(data)}catch{bad++}}
const sync=(u,t,deg)=>dispatch({op:'sync',token:u.token,s:snap(u,t*.02,deg,t/1000)},t);
sync(a,100,4);sync(a,200,10);sync(a,300,14);sync(a,400,0);
const view=sync(b,450,0);
if(view.peers.length!==1||view.peers[0].best!==.2||bad!==2||dispatch({op:'list'}).rooms.length)throw Error('room check failed');
expire(100000);
dispatch({op:'create',name:'Public',diff:0},100001);
if(dispatch({op:'list'}).rooms.length!==1)throw Error('public lobby failed')
console.log('PASS room protocol')
